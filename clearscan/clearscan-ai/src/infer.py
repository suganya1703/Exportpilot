"""
infer.py — ClearScan AI
========================
Run the trained restoration model on a single input image from the CLI.

Usage:
    python src/infer.py \
        --input    path/to/degraded.png \
        --output   path/to/restored.png \
        --checkpoint checkpoints/best.pth \
        --img_size   256

The script:
  1. Loads and (optionally) resizes the input image.
  2. Runs the U-Net in inference mode.
  3. Saves the restored image to --output.
  4. If --ground_truth is provided, also prints PSNR / SSIM improvement.
"""

import argparse
import sys
import time
from pathlib import Path

import cv2
import numpy as np
import torch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from src.model import ClearScanUNet


# ---------------------------------------------------------------------------
# Image I/O helpers
# ---------------------------------------------------------------------------

def load_image(path: str, img_size: int | None = None) -> tuple[np.ndarray, tuple]:
    """
    Load an image as float32 RGB in [0, 1].

    Returns
    -------
    img       : H×W×3 float32 in [0, 1]
    orig_size : (orig_h, orig_w) before any resizing
    """
    bgr = cv2.imread(path, cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(f"Cannot read image: {path}")
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    orig_size = rgb.shape[:2]          # (h, w)

    if img_size is not None:
        rgb = cv2.resize(rgb, (img_size, img_size), interpolation=cv2.INTER_AREA)

    return rgb.astype(np.float32) / 255.0, orig_size


def save_image(img_float: np.ndarray, path: str) -> None:
    """Save float32 [0,1] RGB image as PNG."""
    img_uint8 = (img_float * 255).clip(0, 255).astype(np.uint8)
    bgr       = cv2.cvtColor(img_uint8, cv2.COLOR_RGB2BGR)
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(path, bgr)


def image_to_tensor(img: np.ndarray, device: torch.device) -> torch.Tensor:
    """H×W×3 float32 → 1×3×H×W float32 tensor."""
    t = torch.from_numpy(img.transpose(2, 0, 1)).unsqueeze(0)
    return t.to(device)


def tensor_to_image(t: torch.Tensor) -> np.ndarray:
    """1×3×H×W tensor → H×W×3 float32 in [0,1]."""
    return t.squeeze(0).detach().cpu().permute(1, 2, 0).numpy()


# ---------------------------------------------------------------------------
# Metrics (optional, when ground truth is supplied)
# ---------------------------------------------------------------------------

def compute_metrics(pred: np.ndarray, gt: np.ndarray) -> dict:
    from skimage.metrics import peak_signal_noise_ratio as psnr_fn
    from skimage.metrics import structural_similarity    as ssim_fn

    pred_u8 = (pred * 255).clip(0, 255).astype(np.uint8)
    gt_u8   = (gt   * 255).clip(0, 255).astype(np.uint8)

    psnr = float(psnr_fn(gt_u8, pred_u8, data_range=255))
    ssim = float(ssim_fn(gt_u8, pred_u8, data_range=255, channel_axis=2, win_size=7))
    return {'psnr': psnr, 'ssim': ssim}


# ---------------------------------------------------------------------------
# Core inference
# ---------------------------------------------------------------------------

def run_inference(
    input_path:   str,
    output_path:  str,
    checkpoint:   str,
    img_size:     int | None,
    base_ch:      int,
    ground_truth: str | None,
    preserve_size: bool,
) -> None:

    device = torch.device(
        'cuda' if torch.cuda.is_available() else
        'mps'  if torch.backends.mps.is_available() else
        'cpu'
    )
    print(f"  Device       : {device}")

    # ---- Load model ----
    model = ClearScanUNet(in_channels=3, out_channels=3, base_ch=base_ch).to(device)
    model.eval()

    if checkpoint and Path(checkpoint).exists():
        ckpt = torch.load(checkpoint, map_location=device)
        model.load_state_dict(ckpt['model_state'])
        print(f"  Checkpoint   : {checkpoint}")
    else:
        print("  [WARN] No valid checkpoint found — running with random weights.")

    # ---- Load input image ----
    deg_float, orig_size = load_image(input_path, img_size)
    print(f"  Input        : {input_path}  {orig_size[::-1]} px")  # (w, h) display

    # ---- Run restoration ----
    with torch.no_grad():
        t0       = time.time()
        inp_t    = image_to_tensor(deg_float, device)
        out_t    = model(inp_t)
        elapsed  = time.time() - t0

    restored = tensor_to_image(out_t)
    print(f"  Inference    : {elapsed * 1000:.1f} ms")

    # ---- Optionally resize back to original size ----
    if preserve_size and img_size is not None:
        h, w = orig_size
        restored  = cv2.resize(restored,  (w, h), interpolation=cv2.INTER_CUBIC)
        deg_float = cv2.resize(deg_float, (w, h), interpolation=cv2.INTER_CUBIC)

    # ---- Save output ----
    save_image(restored, output_path)
    print(f"  Saved to     : {output_path}")

    # ---- Optional metrics vs. ground truth ----
    if ground_truth:
        gt_float, _ = load_image(ground_truth, img_size if not preserve_size else None)
        if preserve_size and img_size is not None:
            h, w = orig_size
            gt_float = cv2.resize(gt_float, (w, h), interpolation=cv2.INTER_CUBIC)

        baseline = compute_metrics(deg_float, gt_float)
        improved = compute_metrics(restored,  gt_float)

        print("\n  ┌─────────────┬───────────┬───────────┬───────────┐")
        print("  │ Metric      │ Baseline  │ Restored  │   Delta   │")
        print("  ├─────────────┼───────────┼───────────┼───────────┤")
        print(f"  │ PSNR (dB)   │ {baseline['psnr']:>9.3f} │ {improved['psnr']:>9.3f} "
              f"│ {improved['psnr'] - baseline['psnr']:>+9.3f} │")
        print(f"  │ SSIM        │ {baseline['ssim']:>9.4f} │ {improved['ssim']:>9.4f} "
              f"│ {improved['ssim'] - baseline['ssim']:>+9.4f} │")
        print("  └─────────────┴───────────┴───────────┴───────────┘")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description='ClearScan AI — single-image restoration inference')

    parser.add_argument('--input',         type=str, required=True,
                        help='Path to the degraded input image')
    parser.add_argument('--output',        type=str, default='restored_output.png',
                        help='Path to save the restored image (default: restored_output.png)')
    parser.add_argument('--checkpoint',    type=str, default='checkpoints/best.pth',
                        help='Path to model checkpoint (default: checkpoints/best.pth)')
    parser.add_argument('--img_size',      type=int, default=None,
                        help='Resize input to this square size before inference. '
                             'If omitted, uses the original image size.')
    parser.add_argument('--base_ch',       type=int, default=32,
                        help='Base channels used during training (default: 32)')
    parser.add_argument('--ground_truth',  type=str, default=None,
                        help='Optional path to the clean ground-truth image for metrics')
    parser.add_argument('--preserve_size', action='store_true',
                        help='Resize restored output back to the original image resolution')

    return parser.parse_args()


if __name__ == '__main__':
    args = parse_args()

    print("=" * 55)
    print("  ClearScan AI — Inference")
    print("=" * 55)

    run_inference(
        input_path    = args.input,
        output_path   = args.output,
        checkpoint    = args.checkpoint,
        img_size      = args.img_size,
        base_ch       = args.base_ch,
        ground_truth  = args.ground_truth,
        preserve_size = args.preserve_size,
    )
