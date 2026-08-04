"""
train.py — ClearScan AI
========================
Training loop for the U-Net image restoration model.

Loss function  : L1 (pixel) + Gradient Similarity (edge-aware)
Optimizer      : Adam
LR Scheduler   : CosineAnnealingLR

Usage:
    python src/train.py \
        --clean_dir    data/clean \
        --degraded_dir data/degraded \
        --epochs       50 \
        --batch_size   8 \
        --lr           1e-3 \
        --checkpoint_dir checkpoints \
        --img_size     256
"""

import argparse
import os
import sys
import time
from pathlib import Path

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader

# ---- project imports ----
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from src.model   import ClearScanUNet
from src.dataset import build_dataloaders


# ---------------------------------------------------------------------------
# Loss functions
# ---------------------------------------------------------------------------

class GradientSimilarityLoss(nn.Module):
    """
    Edge-aware loss computed on Sobel gradient maps of predicted vs. target.
    Encourages the network to preserve fine structural details — critical for
    detecting micro-defects on wafer images.
    """

    def __init__(self):
        super().__init__()
        # Sobel kernels (applied per channel via grouped conv)
        kx = torch.tensor([[-1., 0., 1.],
                            [-2., 0., 2.],
                            [-1., 0., 1.]])
        ky = kx.t()
        # Shape: (1, 1, 3, 3)  — will be expanded to all channels at runtime
        self.register_buffer('kx', kx.unsqueeze(0).unsqueeze(0))
        self.register_buffer('ky', ky.unsqueeze(0).unsqueeze(0))

    def _sobel(self, img: torch.Tensor) -> torch.Tensor:
        """Return gradient magnitude for a (B, C, H, W) image."""
        B, C, H, W = img.shape
        # Tile kernels for all channels (groups = C)
        kx = self.kx.expand(C, 1, 3, 3)
        ky = self.ky.expand(C, 1, 3, 3)
        gx = F.conv2d(img, kx, padding=1, groups=C)
        gy = F.conv2d(img, ky, padding=1, groups=C)
        return torch.sqrt(gx ** 2 + gy ** 2 + 1e-8)

    def forward(self, pred: torch.Tensor, target: torch.Tensor) -> torch.Tensor:
        grad_pred   = self._sobel(pred)
        grad_target = self._sobel(target)
        return F.l1_loss(grad_pred, grad_target)


class CombinedLoss(nn.Module):
    """Weighted sum of L1 pixel loss and gradient similarity loss."""

    def __init__(self, l1_weight: float = 1.0, grad_weight: float = 0.5):
        super().__init__()
        self.l1_weight   = l1_weight
        self.grad_weight = grad_weight
        self.l1_loss     = nn.L1Loss()
        self.grad_loss   = GradientSimilarityLoss()

    def forward(self, pred: torch.Tensor, target: torch.Tensor):
        l1   = self.l1_loss(pred, target)
        grad = self.grad_loss(pred, target)
        total = self.l1_weight * l1 + self.grad_weight * grad
        return total, l1.item(), grad.item()


# ---------------------------------------------------------------------------
# Training helpers
# ---------------------------------------------------------------------------

def train_one_epoch(
    model:     nn.Module,
    loader:    DataLoader,
    criterion: nn.Module,
    optimizer: torch.optim.Optimizer,
    device:    torch.device,
) -> dict:
    model.train()
    total_loss = total_l1 = total_grad = 0.0

    for degraded, clean in loader:
        degraded = degraded.to(device, non_blocking=True)
        clean    = clean.to(device,    non_blocking=True)

        optimizer.zero_grad()
        restored            = model(degraded)
        loss, l1_v, grad_v  = criterion(restored, clean)
        loss.backward()
        optimizer.step()

        total_loss += loss.item()
        total_l1   += l1_v
        total_grad += grad_v

    n = len(loader)
    return {'loss': total_loss / n, 'l1': total_l1 / n, 'grad': total_grad / n}


@torch.no_grad()
def validate(
    model:     nn.Module,
    loader:    DataLoader,
    criterion: nn.Module,
    device:    torch.device,
) -> dict:
    model.eval()
    total_loss = total_l1 = total_grad = 0.0

    for degraded, clean in loader:
        degraded = degraded.to(device, non_blocking=True)
        clean    = clean.to(device,    non_blocking=True)

        restored           = model(degraded)
        loss, l1_v, grad_v = criterion(restored, clean)

        total_loss += loss.item()
        total_l1   += l1_v
        total_grad += grad_v

    n = len(loader)
    return {'loss': total_loss / n, 'l1': total_l1 / n, 'grad': total_grad / n}


def save_checkpoint(
    model:     nn.Module,
    optimizer: torch.optim.Optimizer,
    epoch:     int,
    metrics:   dict,
    path:      Path,
) -> None:
    torch.save({
        'epoch':      epoch,
        'model_state': model.state_dict(),
        'optim_state': optimizer.state_dict(),
        'metrics':     metrics,
    }, path)


# ---------------------------------------------------------------------------
# Main training function
# ---------------------------------------------------------------------------

def train(args: argparse.Namespace) -> None:
    device = torch.device(
        'cuda'  if torch.cuda.is_available() else
        'mps'   if torch.backends.mps.is_available() else
        'cpu'
    )
    print(f"  Device         : {device}")

    # ---- Data ----
    print("\n  Loading datasets …")
    train_loader, val_loader = build_dataloaders(
        clean_dir    = args.clean_dir,
        degraded_dir = args.degraded_dir,
        img_size     = args.img_size,
        batch_size   = args.batch_size,
        num_workers  = args.num_workers,
        val_fraction = args.val_fraction,
        seed         = args.seed,
    )

    # ---- Model ----
    model = ClearScanUNet(in_channels=3, out_channels=3, base_ch=args.base_ch).to(device)
    print(f"  Model params   : {model.count_parameters():,}")

    # ---- Resume from checkpoint ----
    start_epoch  = 1
    best_val_loss = float('inf')
    ckpt_dir     = Path(args.checkpoint_dir)
    ckpt_dir.mkdir(parents=True, exist_ok=True)

    if args.resume and Path(args.resume).exists():
        ckpt = torch.load(args.resume, map_location=device)
        model.load_state_dict(ckpt['model_state'])
        start_epoch = ckpt['epoch'] + 1
        print(f"  Resuming from  : {args.resume}  (epoch {ckpt['epoch']})")

    # ---- Optimizer + Scheduler + Loss ----
    optimizer = torch.optim.Adam(model.parameters(), lr=args.lr,
                                  weight_decay=args.weight_decay)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
        optimizer, T_max=args.epochs, eta_min=args.lr * 0.01)
    criterion = CombinedLoss(l1_weight=args.l1_weight,
                              grad_weight=args.grad_weight).to(device)

    # ---- Training loop ----
    print(f"\n  Training for {args.epochs} epochs …\n")
    header = f"{'Epoch':>6}  {'Train Loss':>10}  {'Val Loss':>10}  {'L1':>8}  {'Grad':>8}  {'LR':>10}  {'Time':>7}"
    print(header)
    print('-' * len(header))

    for epoch in range(start_epoch, args.epochs + 1):
        t0 = time.time()

        train_metrics = train_one_epoch(model, train_loader, criterion, optimizer, device)
        val_metrics   = validate(model, val_loader, criterion, device)
        scheduler.step()

        elapsed = time.time() - t0
        lr_now  = optimizer.param_groups[0]['lr']

        print(f"{epoch:>6}  {train_metrics['loss']:>10.5f}  {val_metrics['loss']:>10.5f}"
              f"  {val_metrics['l1']:>8.5f}  {val_metrics['grad']:>8.5f}"
              f"  {lr_now:>10.2e}  {elapsed:>6.1f}s")

        # Save latest checkpoint every epoch
        save_checkpoint(model, optimizer, epoch, val_metrics,
                        ckpt_dir / 'latest.pth')

        # Save best checkpoint
        if val_metrics['loss'] < best_val_loss:
            best_val_loss = val_metrics['loss']
            save_checkpoint(model, optimizer, epoch, val_metrics,
                            ckpt_dir / 'best.pth')
            print(f"         ✓ New best model saved  (val_loss={best_val_loss:.5f})")

        # Periodic checkpoint
        if epoch % args.save_every == 0:
            save_checkpoint(model, optimizer, epoch, val_metrics,
                            ckpt_dir / f'epoch_{epoch:04d}.pth')

    print(f"\n✓ Training complete.  Best val loss: {best_val_loss:.5f}")
    print(f"  Checkpoints saved to: {ckpt_dir}")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description='Train ClearScan AI image restoration model')

    # Data
    parser.add_argument('--clean_dir',    type=str,   default='data/clean')
    parser.add_argument('--degraded_dir', type=str,   default='data/degraded')
    parser.add_argument('--img_size',     type=int,   default=256)
    parser.add_argument('--val_fraction', type=float, default=0.15)

    # Model
    parser.add_argument('--base_ch',      type=int,   default=32,
                        help='Base channels for U-Net (default: 32)')

    # Training
    parser.add_argument('--epochs',       type=int,   default=50)
    parser.add_argument('--batch_size',   type=int,   default=8)
    parser.add_argument('--lr',           type=float, default=1e-3)
    parser.add_argument('--weight_decay', type=float, default=1e-4)
    parser.add_argument('--l1_weight',    type=float, default=1.0)
    parser.add_argument('--grad_weight',  type=float, default=0.5)
    parser.add_argument('--num_workers',  type=int,   default=2)
    parser.add_argument('--seed',         type=int,   default=42)

    # Checkpoints
    parser.add_argument('--checkpoint_dir', type=str, default='checkpoints')
    parser.add_argument('--save_every',     type=int, default=10,
                        help='Save a named checkpoint every N epochs')
    parser.add_argument('--resume',         type=str, default='',
                        help='Path to a checkpoint to resume from')

    return parser.parse_args()


if __name__ == '__main__':
    args = parse_args()

    print("=" * 60)
    print("  ClearScan AI — Training")
    print("=" * 60)
    print(f"  Clean dir      : {args.clean_dir}")
    print(f"  Degraded dir   : {args.degraded_dir}")
    print(f"  Epochs         : {args.epochs}")
    print(f"  Batch size     : {args.batch_size}")
    print(f"  Learning rate  : {args.lr}")
    print(f"  Loss weights   : L1={args.l1_weight}, Grad={args.grad_weight}")

    train(args)
