import base64, io, os
from pathlib import Path
import torch
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from preprocessing import load_image, assess_quality, to_model_array
from gradcam import make_gradcam

app = FastAPI(title="DR Screening ML Service", version="1.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

LABELS = ["No DR", "Mild DR", "Moderate DR", "Severe DR", "Proliferative DR"]
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

DEFAULT_MODEL = "densenet"
MODEL_DIR = Path(__file__).parent / "model"
MODEL_FILES = {
    "densenet": Path(os.getenv("DENSENET_PATH", os.getenv("MODEL_PATH", MODEL_DIR / "best_model.pth"))),
    "resnet": Path(os.getenv("RESNET_PATH", MODEL_DIR / "resnet_model.pth")),
}
MODEL_DISPLAY = {"densenet": "DenseNet121", "resnet": "ResNet"}
RESNET_ARCH = os.getenv("RESNET_ARCH", "resnet50")  # resnet18 | resnet34 | resnet50 | resnet101

# If the ResNet was trained with different preprocessing, replace its entry here.
PREPROCESS = {
    "densenet": to_model_array,
    "resnet": to_model_array,
}

loaded = {}  # name -> (network, target_layer)


def build_network(name: str):
    from torchvision import models
    n = len(LABELS)
    if name == "densenet":
        net = models.densenet121(weights=None)
        net.classifier = torch.nn.Linear(net.classifier.in_features, n)
        return net, net.features.denseblock4
    if name == "resnet":
        net = getattr(models, RESNET_ARCH)(weights=None)
        net.fc = torch.nn.Linear(net.fc.in_features, n)  # must match the head used in training
        return net, net.layer4[-1]
    raise ValueError(f"Unknown model: {name}")


def load_classifier():
    loaded.clear()
    for name, path in MODEL_FILES.items():
        if not path.exists():
            print(f"[ml-service] {name}: checkpoint not found at {path}")
            continue
        try:
            net, layer = build_network(name)
            checkpoint = torch.load(path, map_location=DEVICE, weights_only=True)
            state = checkpoint["model_state_dict"] if "model_state_dict" in checkpoint else checkpoint
            net.load_state_dict(state)
            loaded[name] = (net.to(DEVICE).eval(), layer)
            print(f"[ml-service] {name}: loaded from {path}")
        except Exception as exc:  # one bad checkpoint should not take down the other model
            print(f"[ml-service] {name}: failed to load ({type(exc).__name__}: {exc})")


@app.on_event("startup")
def startup():
    load_classifier()


def to_data_url(image: Image.Image) -> str:
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=88)
    return "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")


def available_models():
    return [
        {"id": name, "label": MODEL_DISPLAY[name], "isDefault": name == DEFAULT_MODEL}
        for name in MODEL_FILES if name in loaded
    ]


@app.get("/health")
def health():
    return {
        "status": "ok", "service": "ml-service",
        "mode": "model" if loaded else "demo",
        "device": str(DEVICE),
        "models": list(loaded),
        "checkpoints": {name: path.exists() for name, path in MODEL_FILES.items()},
    }


@app.get("/models")
def models_list():
    return {"default": DEFAULT_MODEL, "models": available_models()}


@app.post("/predict")
async def predict(image: UploadFile = File(...), model_name: str = Form(DEFAULT_MODEL)):
    model_name = (model_name or DEFAULT_MODEL).lower().strip()
    if model_name not in MODEL_FILES:
        raise HTTPException(status_code=400, detail=f"Unknown model '{model_name}'. Choose one of: {', '.join(MODEL_FILES)}.")
    if image.content_type not in {"image/jpeg", "image/png", "image/webp", "image/bmp"}:
        raise HTTPException(status_code=415, detail="Upload JPG, PNG, WEBP or BMP.")
    raw = await image.read()
    if len(raw) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Maximum image size is 10 MB.")
    try:
        original = load_image(raw)
        quality = assess_quality(original)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    # No models at all -> demo mode (same behaviour as before)
    if not loaded:
        return {
            "mode": "demo", "modelName": model_name, "availableModels": [],
            "predictedClass": None, "predictedLabel": "Model not trained",
            "probabilities": [], "imageQuality": quality, "heatmapDataUrl": to_data_url(original),
            "heatmapAvailable": False,
            "disclaimer": "DEMO MODE: no trained classifier is installed. No DR prediction or Grad-CAM explanation was generated. Research demo only; not a diagnosis."
        }

    # Requested model exists but its checkpoint isn't installed
    if model_name not in loaded:
        raise HTTPException(status_code=404, detail=f"The {MODEL_DISPLAY[model_name]} model is not installed on the ML service.")

    model, target_layer = loaded[model_name]
    tensor = torch.from_numpy(PREPROCESS[model_name](original)).permute(2, 0, 1).unsqueeze(0).to(DEVICE)
    try:
        with torch.no_grad():
            probs = torch.softmax(model(tensor), dim=1)[0]
            predicted = int(torch.argmax(probs).item())
        overlay = make_gradcam(model, tensor, original, target_layer, predicted)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Inference failed: {type(exc).__name__}: {exc}") from exc
    return {
        "mode": "model", "modelName": model_name, "modelLabel": MODEL_DISPLAY[model_name],
        "availableModels": available_models(),
        "predictedClass": predicted, "predictedLabel": LABELS[predicted],
        "probabilities": [{"label": label, "probability": round(float(probs[i].item()), 6)} for i, label in enumerate(LABELS)],
        "imageQuality": quality, "heatmapDataUrl": to_data_url(overlay), "heatmapAvailable": True,
        "disclaimer": "Research screening prototype only; not a diagnosis. Consult a qualified eye-care professional."
    }