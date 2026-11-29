
from pathlib import Path
from PIL import Image
import numpy as np
import argparse


IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".tif", ".tiff"}

MASK_FOLDERS = {
    "Microaneurysms": ("1. Microaneurysms", "_ma"),
    "Haemorrhages": ("2. Haemorrhages", "_he"),
    "Hard Exudates": ("3. Hard Exudates", "_ex"),
    "Soft Exudates": ("4. Soft Exudates", "_se"),
}


def get_images(folder):
    folder = Path(folder)

    if not folder.exists():
        print(f"\nFolder not found: {folder}")
        return {}

    return {
        file.stem.lower(): file
        for file in folder.iterdir()
        if file.is_file() and file.suffix.lower() in IMAGE_EXTENSIONS
    }


def inspect_folder(folder_name, folder_path):
    images = get_images(folder_path)

    print(f"\n{folder_name}: {len(images)} images")

    for image_path in list(images.values())[:3]:
        with Image.open(image_path) as image:
            print(
                f"  {image_path.name} | "
                f"Size: {image.size} | "
                f"Mode: {image.mode}"
            )

    return images


def inspect_mask_values(mask_path):
    with Image.open(mask_path) as mask:
        array = np.array(mask)

        values, counts = np.unique(array, return_counts=True)

        print(f"\n  Mask: {mask_path.name}")
        print(f"  Mode: {mask.mode}")
        print(f"  Unique pixel values: {values[:20]}")
        print(f"  Total unique values: {len(values)}")

        if mask.mode == "P":
            palette = mask.getpalette()

            if palette:
                print("  Palette (first 10 colors):")

                for i in range(min(10, len(palette) // 3)):
                    color = tuple(palette[i * 3:i * 3 + 3])
                    print(f"    Index {i}: {color}")

        print("  Pixel counts:")

        for value, count in zip(values[:20], counts[:20]):
            print(f"    {value}: {count}")


def inspect_dataset(dataset_root):
    dataset_root = Path(dataset_root)

    original_dir = (
        dataset_root
        / "1. Original Images"
        / "a. Training Set"
    )

    groundtruth_dir = (
        dataset_root
        / "2. All Segmentation Groundtruths"
        / "a. Training Set"
    )

    print("\n========== ORIGINAL TRAINING IMAGES ==========")

    originals = inspect_folder(
        "Original Training Images",
        original_dir
    )

    original_names = set(originals.keys())

    print("\n========== MASK INSPECTION ==========")

    for category, (folder_name, suffix) in MASK_FOLDERS.items():

        mask_dir = groundtruth_dir / folder_name

        masks = inspect_folder(category, mask_dir)

        normalized_masks = {}

        for key, path in masks.items():
            if key.endswith(suffix):
                normalized_key = key[:-len(suffix)]
            else:
                normalized_key = key

            normalized_masks[normalized_key] = path

        mask_names = set(normalized_masks.keys())

        matched = original_names & mask_names
        missing = original_names - mask_names
        extra = mask_names - original_names

        print(f"\n{category} matching:")
        print(f"  Matched: {len(matched)}")
        print(f"  Missing masks: {len(missing)}")
        print(f"  Extra masks: {len(extra)}")

        if missing:
            print("  Missing examples:", sorted(missing)[:10])

        if extra:
            print("  Extra examples:", sorted(extra)[:10])

        if normalized_masks:
            first_mask = next(iter(normalized_masks.values()))
            inspect_mask_values(first_mask)

    print("\n========== DATASET INSPECTION COMPLETE ==========")


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--dataset-root",
        type=str,
        default="./datasets/IDRiD"
    )

    args = parser.parse_args()

    inspect_dataset(args.dataset_root)
