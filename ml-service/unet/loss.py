
import torch
import torch.nn as nn
import torch.nn.functional as F


class BCEDiceLoss(nn.Module):

    def __init__(
        self,
        bce_weight=0.5,
        dice_weight=0.5,
        smooth=1.0,
        pos_weights=(20.0, 9.3, 10.7, 15.6)
    ):

        super().__init__()

        self.bce_weight = bce_weight
        self.dice_weight = dice_weight
        self.smooth = smooth

        self.register_buffer(
            "pos_weights",
            torch.tensor(pos_weights, dtype=torch.float32)
        )

    def forward(self, logits, targets, validity):

        probabilities = torch.sigmoid(logits)

        # Expand validity to [B, 4, 1, 1].
        validity = validity[:, :, None, None]

        # Class-specific weighted BCE.
        bce_map = F.binary_cross_entropy_with_logits(
            logits,
            targets,
            pos_weight=self.pos_weights.view(1, 4, 1, 1),
            reduction="none"
        )

        # Ignore unavailable annotations.
        bce_map = bce_map * validity

        valid_pixel_count = (
            validity.sum() * targets.shape[2] * targets.shape[3]
        )

        bce_loss = (
            bce_map.sum() / valid_pixel_count.clamp_min(1.0)
        )

        # Dice calculation.
        intersection = (
            probabilities * targets
        ).sum(dim=(2, 3))

        denominator = (
            probabilities.sum(dim=(2, 3))
            + targets.sum(dim=(2, 3))
        )

        dice_score = (
            2.0 * intersection + self.smooth
        ) / (
            denominator + self.smooth
        )

        dice_loss_per_channel = 1.0 - dice_score

        # Ignore channels without annotations.
        validity_per_channel = validity.squeeze(-1).squeeze(-1)

        dice_loss_per_channel = (
            dice_loss_per_channel * validity_per_channel
        )

        valid_channel_count = validity_per_channel.sum()

        dice_loss = (
            dice_loss_per_channel.sum()
            / valid_channel_count.clamp_min(1.0)
        )

        total_loss = (
            self.bce_weight * bce_loss
            + self.dice_weight * dice_loss
        )

        return total_loss
