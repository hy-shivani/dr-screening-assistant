
import base64
import io
import os
from pathlib import Path

import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

from preprocessing import load_image, assess_quality, to_model_array
from gradcam import make_gradcam

from unet.inference import (
    load_model as load_unet_model,
    predict as predict_lesions
)


# --------------------------------------------------
# APPLICATION CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="DR Screening ML Service",
    version="1.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# MODEL CONFIGURATION
# --------------------------------------------------

LABELS = [
    "No DR",
    "Mild DR",
    "Moderate DR",
    "Severe DR",
    "Proliferative DR"
]

MODEL_PATH = Path(
    os.getenv(
        "MODEL_PATH",
        Path(__file__).parent / "model" / "best_model.pth"
    )
)

RESNET50_PATH = (
    Path(__file__).parent / "model" / "best_resnet50_aptos.pth"
)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

model = None
target_layer = None

resnet50_model = None
unet_model = None


# --------------------------------------------------
# LOAD DENSENET121
# --------------------------------------------------

def load_classifier():

    global model, target_layer

    if not MODEL_PATH.exists():

        model = None
        target_layer = None

        print("DenseNet121 checkpoint not found.")
        return

    from torchvision import models

    network = models.densenet121(weights=None)

    network.classifier = torch.nn.Linear(
        network.classifier.in_features,
        len(LABELS)
    )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=True
    )

    network.load_state_dict(
        checkpoint["model_state_dict"]
        if "model_state_dict" in checkpoint
        else checkpoint
    )

    network.to(DEVICE).eval()

    model = network
    target_layer = network.features.denseblock4

    print("DenseNet121 loaded successfully!")


# --------------------------------------------------
# LOAD RESNET50
# --------------------------------------------------

def load_resnet50():

    global resnet50_model

    if not RESNET50_PATH.exists():

        resnet50_model = None
        print("ResNet50 checkpoint not found.")
        return

    import numpy as np
    from torchvision import models

    torch.serialization.add_safe_globals([
        np._core.multiarray.scalar,
        np.dtype,
        np.dtypes.Float64DType
    ])

    checkpoint = torch.load(
        RESNET50_PATH,
        map_location=DEVICE,
        weights_only=True
    )

    network = models.resnet50(weights=None)

    network.fc = torch.nn.Linear(
        network.fc.in_features,
        len(LABELS)
    )

    network.load_state_dict(
        checkpoint["model_state_dict"]
    )

    network.to(DEVICE).eval()

    resnet50_model = network

    print("ResNet50 loaded successfully!")
    print("ResNet50 epoch:", checkpoint.get("epoch"))
    print("ResNet50 best QWK:", checkpoint.get("best_qwk"))


# --------------------------------------------------
# LOAD U-NET
# --------------------------------------------------

def load_segmentation_model():

    global unet_model

    try:

        unet_model = load_unet_model()

        print("U-Net segmentation model loaded successfully!")

    except Exception as exc:

        unet_model = None

        print(
            "U-Net loading failed:",
            type(exc).__name__,
            str(exc)
        )


# --------------------------------------------------
# APPLICATION STARTUP
# --------------------------------------------------

@app.on_event("startup")
def startup():

    load_classifier()

    try:
        load_resnet50()
    except Exception as exc:
        print(
            "ResNet50 loading failed:",
            type(exc).__name__,
            str(exc)
        )

    load_segmentation_model()


# --------------------------------------------------
# IMAGE ENCODING HELPERS
# --------------------------------------------------

def to_data_url(image: Image.Image) -> str:

    buffer = io.BytesIO()

    image.save(
        buffer,
        format="JPEG",
        quality=88
    )

    encoded = base64.b64encode(
        buffer.getvalue()
    ).decode("ascii")

    return "data:image/jpeg;base64," + encoded


def mask_to_data_url(mask) -> str:

    mask_image = Image.fromarray(
        (mask * 255).astype("uint8")
    )

    buffer = io.BytesIO()

    mask_image.save(
        buffer,
        format="PNG"
    )

    encoded = base64.b64encode(
        buffer.getvalue()
    ).decode("ascii")

    return "data:image/png;base64," + encoded


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "ok",
        "service": "ml-service",
        "device": str(DEVICE),

        "classifierLoaded": model is not None,
        "checkpointFound": MODEL_PATH.exists(),

        "resnet50Loaded": resnet50_model is not None,
        "resnet50CheckpointFound": RESNET50_PATH.exists(),

        "segmentationModelLoaded": unet_model is not None
    }


# --------------------------------------------------
# COMMON IMAGE VALIDATION
# --------------------------------------------------

async def read_uploaded_image(image: UploadFile):

    if image.content_type not in {
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/bmp"
    }:

        raise HTTPException(
            status_code=415,
            detail="Upload JPG, PNG, WEBP or BMP."
        )

    raw = await image.read()

    if len(raw) > 10 * 1024 * 1024:

        raise HTTPException(
            status_code=413,
            detail="Maximum image size is 10 MB."
        )

    try:

        original = load_image(raw)

        quality = assess_quality(original)

        return original, quality

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc)
        ) from exc


# --------------------------------------------------
# DENSENET121 PREDICTION + GRAD-CAM
# EXISTING ENDPOINT PRESERVED
# --------------------------------------------------

@app.post("/predict")
async def predict(image: UploadFile = File(...)):

    original, quality = await read_uploaded_image(image)

    if model is None:

        return {
            "mode": "demo",
            "predictedClass": None,
            "predictedLabel": "Model not trained",
            "probabilities": [],
            "imageQuality": quality,
            "heatmapDataUrl": to_data_url(original),
            "heatmapAvailable": False,
            "disclaimer": (
                "DEMO MODE: no trained classifier is installed. "
                "No DR prediction or Grad-CAM explanation was generated. "
                "Research demo only; not a diagnosis."
            )
        }

    tensor = torch.from_numpy(
        to_model_array(original)
    ).permute(2, 0, 1).unsqueeze(0).to(DEVICE)

    try:

        with torch.no_grad():

            probs = torch.softmax(
                model(tensor),
                dim=1
            )[0]

            predicted = int(torch.argmax(probs).item())

        overlay = make_gradcam(
            model,
            tensor,
            original,
            target_layer,
            predicted
        )

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"DenseNet inference failed: {type(exc).__name__}: {exc}"
        ) from exc

    return {
        "mode": "model",
        "model": "DenseNet121",
        "predictedClass": predicted,
        "predictedLabel": LABELS[predicted],
        "probabilities": [
            {
                "label": label,
                "probability": round(
                    float(probs[i].item()), 6
                )
            }
            for i, label in enumerate(LABELS)
        ],
        "imageQuality": quality,
        "heatmapDataUrl": to_data_url(overlay),
        "heatmapAvailable": True,
        "disclaimer": (
            "Research screening prototype only; not a diagnosis. "
            "Consult a qualified eye-care professional."
        )
    }


# --------------------------------------------------
# RESNET50 PREDICTION
# SEPARATE ENDPOINT
# --------------------------------------------------


@app.post("/predict-resnet50")
async def predict_resnet50(image: UploadFile = File(...)):

    original, quality = await read_uploaded_image(image)

    if resnet50_model is None:
        raise HTTPException(
            status_code=503,
            detail="ResNet50 model is unavailable."
        )

    tensor = torch.from_numpy(
        to_model_array(original)
    ).permute(2, 0, 1).unsqueeze(0).to(DEVICE)

    try:
        # Step 1: Classification
        with torch.no_grad():
            logits = resnet50_model(tensor)
            probs = torch.softmax(logits, dim=1)[0]
            predicted = int(torch.argmax(probs).item())

        # Step 2: Generate ResNet50 Grad-CAM
        target_layer = resnet50_model.layer4[-1]

        with torch.enable_grad():
            overlay = make_gradcam(
                resnet50_model,
                tensor,
                original,
                target_layer,
                predicted
            )

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"ResNet50 inference failed: {type(exc).__name__}: {exc}"
        ) from exc

    # Step 3: Return classification + heatmap
    return {
        "mode": "model",
        "model": "ResNet50",
        "predictedClass": predicted,
        "predictedLabel": LABELS[predicted],

        "probabilities": [
            {
                "label": label,
                "probability": round(
                    float(probs[i].item()), 6
                )
            }
            for i, label in enumerate(LABELS)
        ],

        "imageQuality": quality,

        "heatmapDataUrl": to_data_url(overlay),
        "heatmapAvailable": True,

        "disclaimer": (
            "Research screening prototype only; not a diagnosis. "
            "Consult a qualified eye-care professional."
        )
    }


# --------------------------------------------------
# U-NET LESION SEGMENTATION
# EXISTING ENDPOINT PRESERVED
# --------------------------------------------------

@app.post("/segment")
async def segment(image: UploadFile = File(...)):

    original, quality = await read_uploaded_image(image)

    if unet_model is None:

        raise HTTPException(
            status_code=503,
            detail="U-Net segmentation model is unavailable."
        )

    try:

        result = predict_lesions(
            unet_model,
            original
        )

        masks = result["masks"]

        return {
            "status": "success",
            "imageSize": {
                "width": result["image_size"][0],
                "height": result["image_size"][1]
            },
            "imageQuality": quality,
            "segmentation": {
                "microaneurysms": mask_to_data_url(
                    masks["Microaneurysms"]
                ),
                "haemorrhages": mask_to_data_url(
                    masks["Haemorrhages"]
                ),
                "exudates": mask_to_data_url(
                    masks["Exudates"]
                )
            },
            "disclaimer": (
                "Research segmentation prototype only; "
                "not a diagnosis."
            )
        }

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=(
                f"Segmentation failed: "
                f"{type(exc).__name__}: {exc}"
            )
        ) from exc
