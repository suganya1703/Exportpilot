"""
prepare_dataset.py — ClearScan AI
==================================
Generates synthetic degraded/clean image pairs from a folder of clean images.

Degradation pipeline (applied randomly per image):
  1. Gaussian noise       — simulates sensor noise
  2. Gaussian or motion blur — simulates focus issues / vibration
  3. Downsample → upsample  — simulates resolution loss (aliasing)

Usage:
    python data/prepare_dataset.py \
        --src_dir  data/raw_clean \
        --out_dir  data \
        --num_aug  5 \
        --img_size 256

Outputs:
    data/clean/    — copies of the (possibly cropped/resized) originals
    data/degraded/ — corresponding degraded versions
"""

import argparse
import os
import random
import sys
from pathlib import Path

import cv2
import numpy as np
from tqdm import tqdm


# ---------------------------------------------------------------------------
# Degradation helpers
# ---------------------------------------------------------------------------

def add_gaussian_noise(img: np.ndarray, sigma_range=(10, 50)) -> np.ndarray:
    """Add per-pixel Gaussian noise to a float32 [0,1] image."""
    sigma = random.uniform(*sigma_range) / 255.0
    noise = np.random.normal(0, sigma, img.shape).astype(np.float32)
    return np.clip(img + noise, 0.0, 1.0)


def apply_gaussian_blur(img: np.ndarray, ksize_range=(3, 9)) -> np.ndarray:
    """Apply Gaussian blur; kernel size is always odd."""
    k = random.randrange(ksize_range[0], ksize_range[1] + 1, 2)  # ensure odd
    sigma = random.uniform(0.5, 3.0)
    return cv2.GaussianBlur(img, (k, k), sigma)


def apply_motion_blur(img: np.ndarray, length_range=(5, 20)) -> np.ndarray:
    """Apply horizontal / diagonal motion blur kernel."""
    length = random.randint(*length_range)
    angle  = random.choice([0, 45, 90, 135])           # degrees
    kernel = np.zeros((length, length), dtype=np.float32)
    kernel[length // 2, :] = 1.0                        # horizontal line
    center = (length // 2, length // 2)
    rot    = cv2.getRotationMatrix2D(center, angle, 1.0)
    kernel = cv2.warpAffine(kernel, rot, (length, length))
    kernel /= kernel.sum()
    return cv2.filter2D(img, -1, kernel)


def apply_resolution_loss(img: np.ndarray, scale_range=(2, 4)) -> np.ndarray:
    """Downsample then upsample to simulate low-resolution capture."""
    h, w   = img.shape[:2]
    scale  = random.randint(*scale_range)
    small  = cv2.resize(img, (max(1, w // scale), max(1, h // scale)),
                        interpolation=cv2.INTER_AREA)
    return cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC)


def degrade(img: np.ndarray) -> np.ndarray:
    """
    Apply a random combination of the three degradation types.
    img: float32 HxWxC in [0, 1]
    """
    # Always add some noise
    img = add_gaussian_noise(img, sigma_range=(5, 40))

    # Randomly choose blur type (or none)
    blur_choice = random.choice(['gaussian', 'motion', 'none'])
    if blur_choice == 'gaussian':
        img = apply_gaussian_blur(img)
    elif blur_choice == 'motion':
        img = apply_motion_blur(img)

    # 50 % chance of resolution loss
    if random.random() < 0.5:
        img = apply_resolution_loss(img)

    return np.clip(img, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Synthetic wafer-pattern generator (fallback when no real images exist)
# ---------------------------------------------------------------------------

def generate_synthetic_wafer(size: int = 256) -> np.ndarray:
    """
    Create a synthetic grayscale-ish wafer/circuit image.
    Returns float32 HxWx3 in [0, 1].
    """
    img = np.zeros((size, size, 3), dtype=np.float32)
    cx, cy = size // 2, size // 2

    # Background gradient
    for i in range(size):
        for j in range(size):
            img[i, j] = 0.05 + 0.1 * (i + j) / (2 * size)

    # Concentric rings
    for r in range(20, size // 2, 20):
        cv2.circle(img, (cx, cy), r,
                   (random.uniform(0.3, 0.8),) * 3, thickness=1)

    # Random rectangular die lines
    for _ in range(random.randint(4, 12)):
        x1 = random.randint(0, size - 1)
        y1 = random.randint(0, size - 1)
        x2 = random.randint(0, size - 1)
        y2 = random.randint(0, size - 1)
        color = (random.uniform(0.4, 0.9),) * 3
        cv2.line(img, (x1, y1), (x2, y2), color, 1)

    # Random small bright spots (defect-like features)
    for _ in range(random.randint(5, 20)):
        x = random.randint(5, size - 5)
        y = random.randint(5, size - 5)
        r = random.randint(1, 4)
        brightness = random.uniform(0.7, 1.0)
        cv2.circle(img, (x, y), r, (brightness,) * 3, -1)

    return np.clip(img, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Dataset preparation
# ---------------------------------------------------------------------------

SUPPORTED_EXT = {'.png', '.jpg', '.jpeg', '.tif', '.tiff', '.bmp'}


def load_and_resize(path: Path, size: int) -> np.ndarray | None:
    """Load image, convert to RGB float32, resize to square."""
    img_bgr = cv2.imread(str(path), cv2.IMREAD_COLOR)
    if img_bgr is None:
        return None
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img_rgb, (size, size), interpolation=cv2.INTER_AREA)
    return img_resized.astype(np.float32) / 255.0


def save_image(img_float: np.ndarray, path: Path) -> None:
    """Save float32 [0,1] RGB image as uint8 PNG."""
    img_uint8 = (img_float * 255).clip(0, 255).astype(np.uint8)
    img_bgr   = cv2.cvtColor(img_uint8, cv2.COLOR_RGB2BGR)
    cv2.imwrite(str(path), img_bgr)


def prepare(src_dir: Path, out_dir: Path, num_aug: int, img_size: int) -> None:
    clean_dir    = out_dir / 'clean'
    degraded_dir = out_dir / 'degraded'
    clean_dir.mkdir(parents=True, exist_ok=True)
    degraded_dir.mkdir(parents=True, exist_ok=True)

    # Gather source images
    src_files = [p for p in src_dir.rglob('*') if p.suffix.lower() in SUPPORTED_EXT]

    if not src_files:
        print(f"[WARN] No images found in '{src_dir}'.")
        print("       Generating 50 synthetic wafer images instead …")
        src_files = []   # we'll use synthetic generator below

    counter = 0

    def process_clean(clean_img: np.ndarray, stem: str) -> None:
        nonlocal counter
        for aug_idx in range(num_aug):
            name          = f"{stem}_aug{aug_idx:03d}.png"
            clean_path    = clean_dir    / name
            degraded_path = degraded_dir / name

            # Save the clean ground truth
            save_image(clean_img, clean_path)

            # Generate and save degraded version
            deg_img = degrade(clean_img.copy())
            save_image(deg_img, degraded_path)

            counter += 1

    if src_files:
        for src_path in tqdm(src_files, desc='Processing source images'):
            clean_img = load_and_resize(src_path, img_size)
            if clean_img is None:
                print(f"  [SKIP] Could not read {src_path}")
                continue
            process_clean(clean_img, src_path.stem)
    else:
        # Synthetic fallback — generate 50 base wafer patterns
        for i in tqdm(range(50), desc='Generating synthetic wafers'):
            clean_img = generate_synthetic_wafer(img_size)
            process_clean(clean_img, f"synthetic_wafer_{i:04d}")

    print(f"\n✓ Dataset ready — {counter} pairs written to '{out_dir}'")
    print(f"  clean/    : {clean_dir}")
    print(f"  degraded/ : {degraded_dir}")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_args():
    parser = argparse.ArgumentParser(
        description='Generate synthetic degraded/clean image pairs for ClearScan AI')
    parser.add_argument('--src_dir',  type=str, default='data/raw_clean',
                        help='Folder containing clean source images (default: data/raw_clean)')
    parser.add_argument('--out_dir',  type=str, default='data',
                        help='Output root folder (default: data)')
    parser.add_argument('--num_aug',  type=int, default=5,
                        help='Degraded augmentations per clean image (default: 5)')
    parser.add_argument('--img_size', type=int, default=256,
                        help='Resize all images to this square size (default: 256)')
    parser.add_argument('--seed',     type=int, default=42,
                        help='Random seed for reproducibility (default: 42)')
    return parser.parse_args()


if __name__ == '__main__':
    args = parse_args()
    random.seed(args.seed)
    np.random.seed(args.seed)

    src_dir = Path(args.src_dir)
    out_dir = Path(args.out_dir)

    print("=" * 60)
    print("  ClearScan AI — Dataset Preparation")
    print("=" * 60)
    print(f"  Source dir : {src_dir}")
    print(f"  Output dir : {out_dir}")
    print(f"  Augments   : {args.num_aug} per image")
    print(f"  Image size : {args.img_size}x{args.img_size}")
    print(f"  Seed       : {args.seed}")
    print("=" * 60)

    prepare(src_dir, out_dir, args.num_aug, args.img_size)
