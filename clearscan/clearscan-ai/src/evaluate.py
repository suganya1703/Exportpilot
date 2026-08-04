"""
evaluate.py — ClearScan AI
===========================
Compute PSNR and SSIM for restored images vs. ground truth.
Also reports baseline metrics (degraded vs. clean) to show the improvement.

Usage:
    python src/evaluate.py \
        --clean_dir    data/clean \
        --degraded_dir data/degraded \
        --checkpoint   checkpoints/best.pth \
        --img_size     256 \
        --batch_size   8 \
        --output_csv   results/eval_results.csv
"""

import argparse
import csv
import sys
from pathlib import Path

import numpy as np
import torch
from skimage.metrics import peak_signal_noise_ratio as psnr_fn
from skimage.metrics import structural_similarity    as ssim_fn
from torch.utils.data import DataLoader
from tqdm import tqdm

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from src.dataset import WaferDataset
from src.model   import ClearScanUNet


# ---------------------------------------------------------------------------
# Metric helpers
# ---------------------------------------------------------------------------

def tensor_to_np(t: torch.Tensor) -> np.ndarray:
    """Convert CHW float32 tensor [0,1] → HWC uint8 numpy array."""
    arr = t.detach().cpu().permute(1, 2, 0).numpy()
    return (arr * 255).clip(0, 255).astype(np.uint8)


def compute_psnr(img_a: np.ndarray, img_b: np.ndarray) -> float:
    """PSNR between two HWC uint8 images."""
    return float(psnr_fn(img_a, img_b, data_range=255))


def compute_ssim(img_a: np.ndarray, img_b: np.ndarray) -> float:
    """SSIM between two HWC uint8 images."""
    return float(ssim_fn(img_a, img_b,
                         data_range=255,
                         channel_axis=2,   # multichannel
                         win_size=7))


# ---------------------------------------------------------------------------
# Evaluation function
# ---------------------------------------------------------------------------

@torch.no_grad()
def evaluate(args: argparse.Namespace) -> None:
    device = torch.device(
        'cuda' if torch.cuda.is_available() else
        'mps'  if torch.backends.mps.is_available() else
        'cpu'
    )
    print(f"  Device        : {device}")

    # ---- Dataset ----
    dataset = WaferDataset(
        clean_dir    = args.clean_dir,
        degraded_dir = args.degraded_dir,
        split        = 'val',
        img_size     = args.img_size,
        val_fraction = args.val_fraction,
    )
    loader = DataLoader(dataset, batch_size=args.batch_size,
                        shuffle=False, num_workers=args.num_workers)
    print(f"  Eval samples  : {len(dataset)}")

    # ---- Model ----
    model = ClearScanUNet(in_channels=3, out_channels=3,
                          base_ch=args.base_ch).to(device)

    if args.checkpoint and Path(args.checkpoint).exists():
        ckpt = torch.load(args.checkpoint, map_location=device)
        model.load_state_dict(ckpt['model_state'])
        epoch = ckpt.get('epoch', '?')
        print(f"  Checkpoint    : {args.checkpoint}  (epoch {epoch})")
    else:
        print("  [WARN] No checkpoint loaded — evaluating random weights.")

    model.eval()

    # ---- Accumulators ----
    restored_psnr_list  = []
    restored_ssim_list  = []
    baseline_psnr_list  = []
    baseline_ssim_list  = []
    row_records         = []          # for CSV

    for degraded_batch, clean_batch in tqdm(loader, desc='Evaluating'):
        degraded_batch = degraded_batch.to(device)
        restored_batch = model(degraded_batch)

        for i in range(degraded_batch.size(0)):
            clean_np    = tensor_to_np(clean_batch[i])
            degraded_np = tensor_to_np(degraded_batch[i])
            restored_np = tensor_to_np(restored_batch[i])

            # Restored vs. clean
            r_psnr = compute_psnr(restored_np, clean_np)
            r_ssim = compute_ssim(restored_np, clean_np)

            # Baseline: degraded vs. clean (no restoration)
            b_psnr = compute_psnr(degraded_np, clean_np)
            b_ssim = compute_ssim(degraded_np, clean_np)

            restored_psnr_list.append(r_psnr)
            restored_ssim_list.append(r_ssim)
            baseline_psnr_list.append(b_psnr)
            baseline_ssim_list.append(b_ssim)

            row_records.append({
                'baseline_psnr': f'{b_psnr:.4f}',
                'baseline_ssim': f'{b_ssim:.4f}',
                'restored_psnr': f'{r_psnr:.4f}',
                'restored_ssim': f'{r_ssim:.4f}',
                'delta_psnr':    f'{r_psnr - b_psnr:.4f}',
                'delta_ssim':    f'{r_ssim - b_ssim:.4f}',
            })

    # ---- Aggregate ----
    def mean(lst): return float(np.mean(lst))

    print("\n" + "=" * 58)
    print("  ClearScan AI — Evaluation Results")
    print("=" * 58)
    print(f"  {'Metric':<20}  {'Baseline':>10}  {'Restored':>10}  {'Delta':>10}")
    print(f"  {'-'*20}  {'-'*10}  {'-'*10}  {'-'*10}")
    print(f"  {'PSNR (dB)':<20}  {mean(baseline_psnr_list):>10.3f}  "
          f"{mean(restored_psnr_list):>10.3f}  "
          f"{mean(restored_psnr_list) - mean(baseline_psnr_list):>+10.3f}")
    print(f"  {'SSIM':<20}  {mean(baseline_ssim_list):>10.4f}  "
          f"{mean(restored_ssim_list):>10.4f}  "
          f"{mean(restored_ssim_list) - mean(baseline_ssim_list):>+10.4f}")
    print("=" * 58)

    # ---- Optional CSV export ----
    if args.output_csv:
        out_path = Path(args.output_csv)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        with open(out_path, 'w', newline='') as f:
            fieldnames = list(row_records[0].keys())
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(row_records)
        print(f"\n  Per-image results saved to: {out_path}")

    return {
        'baseline_psnr': mean(baseline_psnr_list),
        'baseline_ssim': mean(baseline_ssim_list),
        'restored_psnr': mean(restored_psnr_list),
        'restored_ssim': mean(restored_ssim_list),
    }


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description='Evaluate ClearScan AI restoration quality (PSNR / SSIM)')

    parser.add_argument('--clean_dir',    type=str,   default='data/clean')
    parser.add_argument('--degraded_dir', type=str,   default='data/degraded')
    parser.add_argument('--checkpoint',   type=str,   default='checkpoints/best.pth')
    parser.add_argument('--img_size',     type=int,   default=256)
    parser.add_argument('--batch_size',   type=int,   default=8)
    parser.add_argument('--num_workers',  type=int,   default=2)
    parser.add_argument('--val_fraction', type=float, default=0.15)
    parser.add_argument('--base_ch',      type=int,   default=32)
    parser.add_argument('--output_csv',   type=str,   default='',
                        help='Optional path to save per-image CSV results')

    return parser.parse_args()


if __name__ == '__main__':
    args = parse_args()

    print("=" * 58)
    print("  ClearScan AI — Evaluation")
    print("=" * 58)
    print(f"  Clean dir     : {args.clean_dir}")
    print(f"  Degraded dir  : {args.degraded_dir}")
    print(f"  Checkpoint    : {args.checkpoint}")
    print(f"  Image size    : {args.img_size}")

    evaluate(args)
