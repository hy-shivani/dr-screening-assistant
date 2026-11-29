
from pathlib import Path

import numpy as np
import torch
from torch.utils.data import Dataset
from PIL import Image


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

IMAGE_SIZE = (768, 512)  # (width, height), preserves retinal aspect ratio

DATASET_ROOT = (
    Path(__file__).resolve().parents[1]
    / "datasets"
    / "IDRiD"
)

ORIGINAL_DIR = (
    DATASET_ROOT
    / "1. Original Images"
    / "a. Training Set"
)

GROUNDTRUTH_DIR = (
    DATASET_ROOT
    / "2. All Segmentation Groundtruths"
    / "a. Training Set"
)


# Four internal segmentation channels.
# Hard and soft exudates will be combined later.

MASK_CONFIG = {
    "MA": {
        "folder": "1. Microaneurysms",
        "suffix": "_ma",
    },
    "HE": {
        "folder": "2. Haemorrhages",
        "suffix": "_he",
    },
    "HARD_EX": {
        "folder": "3. Hard Exudates",
        "suffix": "_ex",
    },
    "SOFT_EX": {
        "folder": "4. Soft Exudates",
        "suffix": "_se",
    },
}


# --------------------------------------------------
# DATASET CLASS
# --------------------------------------------------

class IDRiDDataset(Dataset):

    def __init__(self, image_size=IMAGE_SIZE):

        self.image_size = image_size

        if not ORIGINAL_DIR.exists():
            raise FileNotFoundError(
                f"Original image folder not found: {ORIGINAL_DIR}"
            )

        if not GROUNDTRUTH_DIR.exists():
            raise FileNotFoundError(
                f"Ground-truth folder not found: {GROUNDTRUTH_DIR}"
            )

        self.images = sorted([
            path
            for path in ORIGINAL_DIR.iterdir()
            if path.suffix.lower() in {
                ".jpg", ".jpeg", ".png", ".tif", ".tiff"
            }
        ])

        if not self.images:
            raise RuntimeError("No original images found.")

        # Build image ID -> mask path dictionaries.
        self.mask_paths = {}

        for channel, config in MASK_CONFIG.items():

            folder = GROUNDTRUTH_DIR / config["folder"]
            suffix = config["suffix"]

            if not folder.exists():
                raise FileNotFoundError(
                    f"Mask folder not found: {folder}"
                )

            channel_masks = {}

            for path in folder.iterdir():

                if path.suffix.lower() not in {
                    ".jpg", ".jpeg", ".png", ".tif", ".tiff"
                }:
                    continue

                mask_id = path.stem.lower()

                if mask_id.endswith(suffix):
                    mask_id = mask_id[:-len(suffix)]

                channel_masks[mask_id] = path

            self.mask_paths[channel] = channel_masks

        print("\nIDRiD Dataset Initialized")
        print("-------------------------")
        print(f"Original images: {len(self.images)}")

        for channel, masks in self.mask_paths.items():

            matched = sum(
                image.stem.lower() in masks
                for image in self.images
            )

            print(
                f"{channel}: {matched}/{len(self.images)} masks"
            )

    def __len__(self):
        return len(self.images)

    def load_image(self, image_path):

        image = Image.open(image_path).convert("RGB")

        # Preserve aspect ratio using 768 x 512.
        image = image.resize(
            self.image_size,
            Image.Resampling.BILINEAR
        )

        image_array = np.asarray(
            image,
            dtype=np.float32
        ) / 255.0

        # HWC -> CHW
        image_tensor = torch.from_numpy(
            image_array
        ).permute(2, 0, 1).contiguous()

        return image_tensor

    def load_mask(self, mask_path):

        mask = Image.open(mask_path)

        # Preserve original palette indices.
        mask_array = np.asarray(mask)

        # IDRiD masks are expected to use 0 for background
        # and 1 for the lesion.
        unique_values = np.unique(mask_array)

        if not np.isin(unique_values, [0, 1]).all():
            raise ValueError(
                f"Unexpected mask values in {mask_path.name}: "
                f"{unique_values}"
            )

        binary_mask = (mask_array == 1).astype(np.uint8)

        mask_image = Image.fromarray(binary_mask)

        # Nearest-neighbor interpolation preserves binary labels.
        mask_image = mask_image.resize(
            self.image_size,
            Image.Resampling.NEAREST
        )

        mask_array = np.asarray(
            mask_image,
            dtype=np.float32
        )

        return torch.from_numpy(mask_array)

    def __getitem__(self, index):

        image_path = self.images[index]
        image_id = image_path.stem.lower()

        # Load RGB image.
        image_tensor = self.load_image(image_path)

        masks = []
        validity = []

        # Load all four segmentation channels.
        for channel in MASK_CONFIG:

            mask_path = self.mask_paths[channel].get(image_id)

            if mask_path is None:

                # Placeholder only. Validity=0 means this
                # channel must be excluded from the loss.
                mask_tensor = torch.zeros(
                    IMAGE_SIZE[1],
                    IMAGE_SIZE[0],
                    dtype=torch.float32
                )

                is_valid = 0.0

            else:

                mask_tensor = self.load_mask(mask_path)
                is_valid = 1.0

            masks.append(mask_tensor)
            validity.append(is_valid)

        # [4, H, W]
        masks_tensor = torch.stack(masks, dim=0)

        # [4]
        validity_tensor = torch.tensor(
            validity,
            dtype=torch.float32
        )

        return (
            image_tensor,
            masks_tensor,
            validity_tensor,
            image_id
        )


# --------------------------------------------------
# TEST DATASET
# --------------------------------------------------

if __name__ == "__main__":

    dataset = IDRiDDataset()

    print("\nTesting first dataset sample...")

    image, masks, validity, image_id = dataset[0]

    print("\nSample details")
    print("--------------")

    print("Image ID:", image_id)
    print("Image shape:", image.shape)
    print("Masks shape:", masks.shape)
    print("Validity:", validity.tolist())

    print("\nMask channel information:")

    channel_names = [
        "Microaneurysms",
        "Haemorrhages",
        "Hard Exudates",
        "Soft Exudates",
    ]

    for i, name in enumerate(channel_names):

        positive_pixels = int(masks[i].sum().item())

        print(
            f"{name}: "
            f"Valid={bool(validity[i].item())}, "
            f"Positive pixels={positive_pixels}"
        )

    print("\nDataset loader test completed!")
