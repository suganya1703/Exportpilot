"""
model.py — ClearScan AI
========================
U-Net style encoder-decoder CNN for image restoration.

Architecture:
  • 4-level encoder (doubling channels each level)
  • Bottleneck
  • 4-level decoder with skip connections from encoder
  • Base channels = 32  →  32 → 64 → 128 → 256 → 512 (bottleneck)
  • Input  : 3-channel RGB image  (any H×W, ideally multiples of 16)
  • Output : 3-channel RGB image  (same spatial size), sigmoid activation

Run standalone to verify output shape:
    python src/model.py
"""

import torch
import torch.nn as nn
import torch.nn.functional as F


# ---------------------------------------------------------------------------
# Building blocks
# ---------------------------------------------------------------------------

class DoubleConv(nn.Module):
    """Two consecutive Conv → BatchNorm → ReLU blocks."""

    def __init__(self, in_ch: int, out_ch: int):
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_ch, out_ch, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_ch),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_ch, out_ch, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_ch),
            nn.ReLU(inplace=True),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.block(x)


class EncoderBlock(nn.Module):
    """DoubleConv followed by 2×2 MaxPool; returns both the feature map and the pooled output."""

    def __init__(self, in_ch: int, out_ch: int):
        super().__init__()
        self.conv = DoubleConv(in_ch, out_ch)
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)

    def forward(self, x: torch.Tensor):
        feat   = self.conv(x)   # saved for skip connection
        pooled = self.pool(feat)
        return feat, pooled


class DecoderBlock(nn.Module):
    """
    Bilinear upsample → concatenate skip → DoubleConv.
    Using bilinear upsample instead of ConvTranspose2d keeps spatial sizes
    consistent regardless of odd input dimensions.
    """

    def __init__(self, in_ch: int, skip_ch: int, out_ch: int):
        super().__init__()
        self.up   = nn.Upsample(scale_factor=2, mode='bilinear', align_corners=True)
        self.conv = DoubleConv(in_ch + skip_ch, out_ch)

    def forward(self, x: torch.Tensor, skip: torch.Tensor) -> torch.Tensor:
        x = self.up(x)
        # Pad if spatial dims mismatch due to odd encoder inputs
        if x.shape != skip.shape:
            x = F.pad(x, [0, skip.shape[3] - x.shape[3],
                          0, skip.shape[2] - x.shape[2]])
        x = torch.cat([skip, x], dim=1)
        return self.conv(x)


# ---------------------------------------------------------------------------
# Main model
# ---------------------------------------------------------------------------

class ClearScanUNet(nn.Module):
    """
    U-Net style restoration network for semiconductor inspection images.

    Parameters
    ----------
    in_channels  : int  — input image channels  (default 3 for RGB)
    out_channels : int  — output image channels (default 3 for RGB)
    base_ch      : int  — base number of feature channels (default 32)
    """

    def __init__(self, in_channels: int = 3, out_channels: int = 3, base_ch: int = 32):
        super().__init__()

        b = base_ch  # shorthand

        # ---- Encoder (4 levels) ----
        self.enc1 = EncoderBlock(in_channels, b)        #  3 →  32
        self.enc2 = EncoderBlock(b,           b * 2)    # 32 →  64
        self.enc3 = EncoderBlock(b * 2,       b * 4)    # 64 → 128
        self.enc4 = EncoderBlock(b * 4,       b * 8)    #128 → 256

        # ---- Bottleneck ----
        self.bottleneck = DoubleConv(b * 8, b * 16)     #256 → 512

        # ---- Decoder (4 levels) ----
        # DecoderBlock(in_ch_from_below, skip_ch, out_ch)
        self.dec4 = DecoderBlock(b * 16, b * 8,  b * 8)   # 512+256 → 256
        self.dec3 = DecoderBlock(b * 8,  b * 4,  b * 4)   # 256+128 → 128
        self.dec2 = DecoderBlock(b * 4,  b * 2,  b * 2)   # 128+ 64 →  64
        self.dec1 = DecoderBlock(b * 2,  b,       b)       #  64+ 32 →  32

        # ---- Output head ----
        self.out_conv = nn.Conv2d(b, out_channels, kernel_size=1)
        self.sigmoid  = nn.Sigmoid()   # squash to [0, 1] for pixel values

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Encoder
        s1, x = self.enc1(x)   # skip1 at full res,    x at 1/2
        s2, x = self.enc2(x)   # skip2 at 1/2 res,     x at 1/4
        s3, x = self.enc3(x)   # skip3 at 1/4 res,     x at 1/8
        s4, x = self.enc4(x)   # skip4 at 1/8 res,     x at 1/16

        # Bottleneck
        x = self.bottleneck(x) # 1/16 res

        # Decoder
        x = self.dec4(x, s4)   # → 1/8
        x = self.dec3(x, s3)   # → 1/4
        x = self.dec2(x, s2)   # → 1/2
        x = self.dec1(x, s1)   # → full res

        # Output
        return self.sigmoid(self.out_conv(x))

    def count_parameters(self) -> int:
        """Return total number of trainable parameters."""
        return sum(p.numel() for p in self.parameters() if p.requires_grad)


# ---------------------------------------------------------------------------
# Standalone test
# ---------------------------------------------------------------------------

if __name__ == '__main__':
    print("=" * 55)
    print("  ClearScan AI — U-Net Model Standalone Test")
    print("=" * 55)

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"  Device      : {device}")

    model = ClearScanUNet(in_channels=3, out_channels=3, base_ch=32).to(device)

    # Test with a 256×256 batch
    dummy_input = torch.randn(2, 3, 256, 256, device=device)
    with torch.no_grad():
        output = model(dummy_input)

    print(f"  Input shape : {tuple(dummy_input.shape)}")
    print(f"  Output shape: {tuple(output.shape)}")
    print(f"  Output range: [{output.min():.4f}, {output.max():.4f}]  (should be in [0,1])")
    print(f"  Parameters  : {model.count_parameters():,}")
    assert output.shape == dummy_input.shape, "Output shape mismatch!"
    assert 0.0 <= output.min() and output.max() <= 1.0, "Output not in [0,1]!"

    # Test with an asymmetric size to verify padding logic
    dummy_odd = torch.randn(1, 3, 200, 300, device=device)
    with torch.no_grad():
        out_odd = model(dummy_odd)
    print(f"\n  Odd-size input  : {tuple(dummy_odd.shape)}")
    print(f"  Odd-size output : {tuple(out_odd.shape)}")
    assert out_odd.shape == dummy_odd.shape, "Odd-size output shape mismatch!"

    print("\n✓ All checks passed.")
