
import random
from pathlib import Path

import numpy as np
import torch
from torch.utils.data import DataLoader, Subset

from dataset import IDRiDDataset
from model import UNet
from loss import BCEDiceLoss


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

SEED = 42

EPOCHS = 50
BATCH_SIZE = 1
LEARNING_RATE = 0.0001

TRAIN_RATIO = 0.8

NUM_WORKERS = 0  # Safe for Windows

CHANNEL_NAMES = [
    "Microaneurysms",
    "Haemorrhages",
    "Hard Exudates",
    "Soft Exudates",
]

CHECKPOINT_DIR = Path("/content/drive/MyDrive/dr_screening_training/checkpoints")
CHECKPOINT_DIR.mkdir(parents=True, exist_ok=True)

BEST_MODEL_PATH = CHECKPOINT_DIR / "best_unet_exp3.pth"


# --------------------------------------------------
# REPRODUCIBILITY
# --------------------------------------------------

def set_seed(seed):

    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)

    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


# --------------------------------------------------
# TRAIN / VALIDATION SPLIT
# --------------------------------------------------

def create_dataloaders(dataset):

    total_size = len(dataset)

    indices = list(range(total_size))

    generator = torch.Generator().manual_seed(SEED)

    shuffled_indices = torch.randperm(
        total_size,
        generator=generator
    ).tolist()

    train_size = int(TRAIN_RATIO * total_size)

    train_indices = shuffled_indices[:train_size]
    val_indices = shuffled_indices[train_size:]

    train_dataset = Subset(dataset, train_indices)
    val_dataset = Subset(dataset, val_indices)

    train_loader = DataLoader(
        train_dataset,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=NUM_WORKERS,
        pin_memory=torch.cuda.is_available()
    )

    val_loader = DataLoader(
        val_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS,
        pin_memory=torch.cuda.is_available()
    )

    print("\nDataset Split")
    print("-------------")
    print(f"Total images: {total_size}")
    print(f"Training images: {len(train_dataset)}")
    print(f"Validation images: {len(val_dataset)}")

    # Check annotation availability in both splits.
    for split_name, split_indices in [
        ("Training", train_indices),
        ("Validation", val_indices)
    ]:

        valid_counts = torch.zeros(4)

        for index in split_indices:
            image_id = dataset.images[index].stem.lower()

            for channel_index, channel in enumerate(
                dataset.mask_paths
            ):
                if image_id in dataset.mask_paths[channel]:
                    valid_counts[channel_index] += 1

        print(f"\n{split_name} annotation counts:")

        for name, count in zip(CHANNEL_NAMES, valid_counts):
            print(f"  {name}: {int(count)}")

    return train_loader, val_loader


# --------------------------------------------------
# TRAINING FUNCTION
# --------------------------------------------------

def train_one_epoch(
    model,
    loader,
    criterion,
    optimizer,
    device
):

    model.train()

    running_loss = 0.0

    for images, masks, validity, _ in loader:

        images = images.to(device)
        masks = masks.to(device)
        validity = validity.to(device)

        optimizer.zero_grad(set_to_none=True)

        logits = model(images)

        loss = criterion(
            logits,
            masks,
            validity
        )

        loss.backward()

        optimizer.step()

        running_loss += loss.item()

    epoch_loss = running_loss / len(loader)

    return epoch_loss


# --------------------------------------------------
# VALIDATION FUNCTION
# --------------------------------------------------

def validate(
    model,
    loader,
    criterion,
    device
):

    model.eval()

    running_loss = 0.0

    with torch.no_grad():

        for images, masks, validity, _ in loader:

            images = images.to(device)
            masks = masks.to(device)
            validity = validity.to(device)

            logits = model(images)

            loss = criterion(
                logits,
                masks,
                validity
            )

            running_loss += loss.item()

    validation_loss = running_loss / len(loader)

    return validation_loss


# --------------------------------------------------
# MAIN TRAINING PIPELINE
# --------------------------------------------------

def main():

    set_seed(SEED)

    # Select GPU if available.
    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    print("\nU-Net Training")
    print("==============")
    print("Device:", device)

    if device.type == "cuda":
        print("GPU:", torch.cuda.get_device_name(0))

    # 1. Load dataset.
    dataset = IDRiDDataset()

    # 2. Create train and validation loaders.
    train_loader, val_loader = create_dataloaders(dataset)

    # 3. Initialize U-Net.
    model = UNet(
        in_channels=3,
        out_channels=4
    ).to(device)

    # 4. Initialize loss function.
    criterion = BCEDiceLoss(
        bce_weight=0.5,
        dice_weight=0.5,
        pos_weights=(20.0, 4.5, 10.7, 15.6)
    ).to(device)

    # 5. Initialize optimizer.
    optimizer = torch.optim.AdamW(
        model.parameters(),
        lr=LEARNING_RATE,
        weight_decay=1e-5
    )

    best_val_loss = float("inf")

    print("\nStarting Training")
    print("=================")

    # 6. Training loop.
    for epoch in range(EPOCHS):

        train_loss = train_one_epoch(
            model,
            train_loader,
            criterion,
            optimizer,
            device
        )

        val_loss = validate(
            model,
            val_loader,
            criterion,
            device
        )

        print(
            f"Epoch [{epoch + 1}/{EPOCHS}] "
            f"| Train Loss: {train_loss:.4f} "
            f"| Validation Loss: {val_loss:.4f}"
        )

        # 7. Save the best model.
        if val_loss < best_val_loss:

            best_val_loss = val_loss

            checkpoint = {
                "epoch": epoch + 1,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "best_val_loss": best_val_loss,
                "channel_names": CHANNEL_NAMES,
                "image_size": (768, 512),

                # Experiment details
                "experiment": "Reduced Haemorrhage Weight BCE + Dice",
                "pos_weights": [20.0, 4.5, 10.7, 15.6],
                "seed": SEED,
            }

            torch.save(
                checkpoint,
                BEST_MODEL_PATH
            )

            print(
                f"  Best model saved! "
                f"Validation Loss: {best_val_loss:.4f}"
            )

    print("\nTraining Completed!")
    print("--------------------")
    print("Best Validation Loss:", f"{best_val_loss:.4f}")
    print("Best Model Path:", BEST_MODEL_PATH)


# --------------------------------------------------
# ENTRY POINT
# --------------------------------------------------

if __name__ == "__main__":
    main()
