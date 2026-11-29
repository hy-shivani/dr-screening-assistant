
from pathlib import Path

import torch
import numpy as np
from PIL import Image
from torchvision import transforms

# Support both standalone execution and FastAPI package imports
try:
    from .model import UNet
except ImportError:
    from model import UNet


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

CHECKPOINT_PATH = (
    BASE_DIR / "checkpoints" / "best_unet_weighted.pth"
)

IMAGE_WIDTH = 768
IMAGE_HEIGHT = 512

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

CHANNEL_NAMES = [
    "Microaneurysms",
    "Haemorrhages",
    "Hard Exudates",
    "Soft Exudates"
]

THRESHOLDS = [0.5, 0.5, 0.5, 0.5]


# --------------------------------------------------
# IMAGE PREPROCESSING
# --------------------------------------------------

transform = transforms.Compose([
    transforms.Resize(
        (IMAGE_HEIGHT, IMAGE_WIDTH),
        interpolation=transforms.InterpolationMode.BILINEAR
    ),
    transforms.ToTensor()
])


def preprocess_image(image_input):

    if isinstance(image_input, (str, Path)):

        image = Image.open(image_input).convert("RGB")

    elif isinstance(image_input, Image.Image):

        image = image_input.convert("RGB")

    else:

        raise TypeError(
            "Input must be an image path or PIL Image."
        )

    original_size = image.size

    image_tensor = transform(image).unsqueeze(0)

    return image_tensor, original_size


# --------------------------------------------------
# LOAD TRAINED U-NET
# --------------------------------------------------

def load_model():

    if not CHECKPOINT_PATH.exists():

        raise FileNotFoundError(
            f"Checkpoint not found: {CHECKPOINT_PATH}"
        )

    model = UNet(
        in_channels=3,
        out_channels=4
    ).to(DEVICE)

    checkpoint = torch.load(
        CHECKPOINT_PATH,
        map_location=DEVICE,
        weights_only=True
    )

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model.eval()

    print("U-Net checkpoint loaded successfully!")
    print("Experiment:", checkpoint.get("experiment"))
    print("Device:", DEVICE)

    return model


# --------------------------------------------------
# LESION SEGMENTATION
# --------------------------------------------------

def predict(model, image_input):

    image_tensor, original_size = preprocess_image(
        image_input
    )

    image_tensor = image_tensor.to(DEVICE)

    with torch.no_grad():

        logits = model(image_tensor)

        probabilities = torch.sigmoid(logits)

    probabilities = (
        probabilities.squeeze(0).cpu().numpy()
    )

    masks = {}

    for index, channel_name in enumerate(CHANNEL_NAMES):

        threshold = THRESHOLDS[index]

        binary_mask = (
            probabilities[index] >= threshold
        ).astype(np.uint8)

        # Resize mask to original image dimensions
        # Nearest-neighbour preserves binary values

        resized_mask = Image.fromarray(
            binary_mask * 255
        ).resize(
            original_size,
            resample=Image.Resampling.NEAREST
        )

        masks[channel_name] = (
            np.array(resized_mask) > 0
        ).astype(np.uint8)

    # Combine hard and soft exudates

    exudate_mask = np.maximum(
        masks["Hard Exudates"],
        masks["Soft Exudates"]
    )

    # Final three-category output

    final_masks = {
        "Microaneurysms": masks["Microaneurysms"],
        "Haemorrhages": masks["Haemorrhages"],
        "Exudates": exudate_mask
    }

    return {
        "image_size": original_size,
        "probabilities": probabilities,
        "masks": final_masks
    }


# --------------------------------------------------
# SAVE PREDICTIONS
# --------------------------------------------------

def save_predictions(result, output_dir):

    output_dir = Path(output_dir)

    output_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    for name, mask in result["masks"].items():

        filename = (
            name.lower().replace(" ", "_") + ".png"
        )

        output_path = output_dir / filename

        Image.fromarray(
            (mask * 255).astype(np.uint8)
        ).save(output_path)

        print("Saved:", output_path)


# --------------------------------------------------
# QUICK TEST
# --------------------------------------------------

if __name__ == "__main__":

    model = load_model()

    print("\nInference module is ready!")
    print("Input size:", IMAGE_WIDTH, "x", IMAGE_HEIGHT)
    print("Output channels:", CHANNEL_NAMES)
