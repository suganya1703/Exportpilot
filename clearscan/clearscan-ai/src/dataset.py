"""
dataset.py — ClearScan AI
==========================
PyTorch Dataset that loads matched clean / degraded image pairs.

Expected directory layout:
    data/
    ├── clean/       *.png (ground-truth images)
    └── degraded/    *.png (corresponding degraded images, same filenames)

Usage:
    from src.dataset import WaferDataset
    ds = WaferDataset('data/clean', 'data/degraded', split='train')
    degraded, clean = ds[0]   # both are float32 tensors in [0, 1]
"""

import os
import random
from pathlib import Path
from typing import Callable, Optional, Tuple

import albumentations as A
import cv2
import numpy as np
import torch
from albumentations.pytorch import ToTensorV2
from torch.utils.data import DataLoader, Dataset


# ---------------------------------------------------------------------------
# Default augmentation transforms
# ---------------------------------------------------------------------------

def get_train_transform(img_size: int = 256) -> A.Compose:
    """
    Joint spatial augmentations applied to *both* clean and degraded images
    so they stay geometrically aligned.  Colour/noise augmentations are NOT
    applied here — those belong in the degradation pipeline.
    """
    return A.Compose([
        A.RandomCrop(height=img_size, width=img_size, p=1.0),
        A.HorizontalFlip(p=0.5),
        A.VerticalFlip(p=0.5),
        A.RandomRotate90(p=0.5),
        # No ToTensor here — we handle conversion manually to keep both images in sync
    ], additional_targets={'clean': 'image'})


def get_val_transform(img_size: int = 256) -> A.Compose:
    return A.Compose([
        A.CenterCrop(height=img_size, width=img_size, p=1.0),
    ], additional_targets={'clean': 'image'})


# ---------------------------------------------------------------------------
# Dataset class
# ---------------------------------------------------------------------------

SUPPORTED_EXT = {'.png', '.jpg', '.jpeg', '.tif', '.tiff', '.bmp'}


class WaferDataset(Dataset):
    """
    Loads (degraded, clean) image pairs for wafer inspection restoration.

    Parameters
    ----------
    clean_dir    : path to folder of clean ground-truth images
    degraded_dir : path to folder of degraded images (matching filenames)
    split        : 'train' | 'val' | 'test'  — controls augmentation
    img_size     : spatial size for cropping (images must be >= this size)
    val_fraction : fraction of files to use as validation (only used when
                   no explicit split subfolder exists)
    transform    : override the default albumentations pipeline
    seed         : random seed for train/val split
    """

    def __init__(
        self,
        clean_dir:    str,
        degraded_dir: str,
        split:        str  = 'train',
        img_size:     int  = 256,
        val_fraction: float = 0.15,
        transform:    Optional[Callable] = None,
        seed:         int  = 42,
    ):
        self.clean_dir    = Path(clean_dir)
        self.degraded_dir = Path(degraded_dir)
        self.img_size     = img_size
        self.split        = split

        # Gather all file pairs present in both directories
        all_names = sorted([
            p.name for p in self.clean_dir.iterdir()
            if p.suffix.lower() in SUPPORTED_EXT
            and (self.degraded_dir / p.name).exists()
        ])

        if not all_names:
            raise FileNotFoundError(
                f"No matching image pairs found.\n"
                f"  clean_dir    : {self.clean_dir}\n"
                f"  degraded_dir : {self.degraded_dir}\n"
                "Run data/prepare_dataset.py first."
            )

        # Reproducible train / val split
        rng = random.Random(seed)
        shuffled = all_names[:]
        rng.shuffle(shuffled)

        n_val = max(1, int(len(shuffled) * val_fraction))
        if split == 'train':
            self.filenames = shuffled[n_val:]
        elif split in ('val', 'test'):
            self.filenames = shuffled[:n_val]
        else:
            raise ValueError(f"split must be 'train', 'val', or 'test', got '{split}'")

        # Albumentations pipeline
        if transform is not None:
            self.transform = transform
        elif split == 'train':
            self.transform = get_train_transform(img_size)
        else:
            self.transform = get_val_transform(img_size)

    # ------------------------------------------------------------------

    def __len__(self) -> int:
        return len(self.filenames)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        name = self.filenames[idx]

        degraded_img = self._load(self.degraded_dir / name)
        clean_img    = self._load(self.clean_dir    / name)

        # Apply identical spatial transforms to both images
        if self.transform is not None:
            result      = self.transform(image=degraded_img, clean=clean_img)
            degraded_img = result['image']
            clean_img    = result['clean']

        # HWC float32 → CHW float32 tensor in [0, 1]
        degraded_t = self._to_tensor(degraded_img)
        clean_t    = self._to_tensor(clean_img)

        return degraded_t, clean_t

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _load(path: Path) -> np.ndarray:
        """Load image as RGB uint8 numpy array (H×W×3)."""
        bgr = cv2.imread(str(path), cv2.IMREAD_COLOR)
        if bgr is None:
            raise IOError(f"Could not read image: {path}")
        return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    @staticmethod
    def _to_tensor(img: np.ndarray) -> torch.Tensor:
        """Convert H×W×C uint8 or float32 array to C×H×W float32 tensor in [0,1]."""
        if img.dtype == np.uint8:
            img = img.astype(np.float32) / 255.0
        elif img.max() > 1.0:
            img = img / 255.0
        # H W C → C H W
        return torch.from_numpy(img.transpose(2, 0, 1))

    def get_filename(self, idx: int) -> str:
        return self.filenames[idx]


# ---------------------------------------------------------------------------
# Convenience factory
# ---------------------------------------------------------------------------

def build_dataloaders(
    clean_dir:    str,
    degraded_dir: str,
    img_size:     int = 256,
    batch_size:   int = 8,
    num_workers:  int = 2,
    val_fraction: float = 0.15,
    seed:         int   = 42,
) -> Tuple[DataLoader, DataLoader]:
    """Return (train_loader, val_loader) ready to iterate."""
    train_ds = WaferDataset(clean_dir, degraded_dir,
                            split='train', img_size=img_size,
                            val_fraction=val_fraction, seed=seed)
    val_ds   = WaferDataset(clean_dir, degraded_dir,
                            split='val',   img_size=img_size,
                            val_fraction=val_fraction, seed=seed)

    train_loader = DataLoader(train_ds, batch_size=batch_size,
                              shuffle=True,  num_workers=num_workers,
                              pin_memory=True, drop_last=True)
    val_loader   = DataLoader(val_ds,   batch_size=batch_size,
                              shuffle=False, num_workers=num_workers,
                              pin_memory=True)

    print(f"  Train samples : {len(train_ds)}")
    print(f"  Val   samples : {len(val_ds)}")
    return train_loader, val_loader


# ---------------------------------------------------------------------------
# Quick sanity check
# ---------------------------------------------------------------------------

if __name__ == '__main__':
    import sys
    clean_dir    = sys.argv[1] if len(sys.argv) > 1 else 'data/clean'
    degraded_dir = sys.argv[2] if len(sys.argv) > 2 else 'data/degraded'

    print("=" * 50)
    print("  ClearScan AI — Dataset Sanity Check")
    print("=" * 50)

    try:
        ds = WaferDataset(clean_dir, degraded_dir, split='train')
        deg, cln = ds[0]
        print(f"  Dataset size   : {len(ds)}")
        print(f"  Degraded shape : {tuple(deg.shape)}  range [{deg.min():.3f}, {deg.max():.3f}]")
        print(f"  Clean shape    : {tuple(cln.shape)}  range [{cln.min():.3f}, {cln.max():.3f}]")
        print("✓ Dataset OK")
    except FileNotFoundError as e:
        print(f"[INFO] {e}")
        print("Run `python data/prepare_dataset.py` first to generate data.")
