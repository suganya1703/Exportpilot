# ClearScan AI 🔬

**AI-Based Restoration of Degraded Images for Semiconductor Inspection**  
*Team: Silicon Soup | KLA Hackathon*

---

## Problem Statement

Semiconductor wafer and chip inspection images are routinely degraded by:
- **Sensor noise** — random pixel-level noise from the imaging hardware
- **Blur** — Gaussian defocus or motion blur from vibration / fast scanning
- **Resolution loss** — aliasing from lower-resolution acquisition modes

Degraded images reduce the accuracy of downstream defect-detection algorithms, leading to missed defects (false negatives) or wasted re-inspection cycles (false positives).

---

## Solution Overview

ClearScan AI trains a **U-Net style deep convolutional network** to map a degraded image back to a clean, high-fidelity version. The restoration step is inserted as a pre-processing stage before any defect-detection pipeline.

```
Degraded image  →  [ClearScan U-Net]  →  Restored image  →  Defect Detector
```

Key design choices:
- **U-Net with skip connections** — preserves fine structural detail at every resolution scale, which is critical for micro-defect visibility.
- **Combined L1 + Gradient Similarity loss** — L1 ensures pixel-level fidelity; gradient loss penalises blurred edges and missing fine structures.
- **Synthetic training data** — generated on-the-fly from any folder of clean images using configurable Gaussian noise, Gaussian/motion blur, and resolution loss, so the model can be adapted to any imaging setup without collecting paired real data.

---

## Folder Structure

```
clearscan-ai/
├── data/
│   ├── prepare_dataset.py   # Generate synthetic degraded/clean pairs
│   ├── clean/               # Ground-truth images (output of prepare_dataset.py)
│   └── degraded/            # Degraded counterparts
├── src/
│   ├── model.py             # U-Net architecture (runs standalone)
│   ├── dataset.py           # PyTorch Dataset + DataLoader factory
│   ├── train.py             # Training loop (L1 + Grad loss, Adam, CosineAnnealingLR)
│   ├── evaluate.py          # PSNR / SSIM evaluation vs. baseline
│   └── infer.py             # Single-image restoration CLI
├── demo/
│   └── app.py               # Streamlit interactive demo
├── checkpoints/             # Saved model weights (created during training)
├── requirements.txt
└── README.md
```

---

## Tech Stack

| Component         | Library / Tool          | Version   |
|-------------------|-------------------------|-----------|
| Deep learning     | PyTorch                 | 2.3.1     |
| Image processing  | OpenCV                  | 4.10.0    |
| Augmentations     | Albumentations          | 1.4.11    |
| Metrics           | scikit-image (PSNR/SSIM)| 0.24.0    |
| Array ops         | NumPy                   | 1.26.4    |
| Demo UI           | Streamlit               | 1.37.1    |
| Image I/O (demo)  | Pillow                  | 10.4.0    |

---

## Quickstart

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Prepare dataset

```bash
# Option A: Use your own clean images
python data/prepare_dataset.py --src_dir path/to/clean_images --out_dir data --num_aug 5

# Option B: No images? A synthetic wafer generator creates 50 base patterns automatically
python data/prepare_dataset.py --out_dir data --num_aug 5
```

This writes matched pairs to `data/clean/` and `data/degraded/`.

### 3. Verify the model architecture

```bash
python src/model.py
# Prints: input shape, output shape, param count, and runs assertion checks
```

### 4. Train

```bash
python src/train.py \
    --clean_dir    data/clean \
    --degraded_dir data/degraded \
    --epochs       50 \
    --batch_size   8 \
    --lr           1e-3 \
    --checkpoint_dir checkpoints
```

Best checkpoint is saved automatically to `checkpoints/best.pth`.

### 5. Evaluate

```bash
python src/evaluate.py \
    --clean_dir    data/clean \
    --degraded_dir data/degraded \
    --checkpoint   checkpoints/best.pth \
    --output_csv   results/eval_results.csv
```

Reports baseline PSNR / SSIM (degraded vs. clean) and restored PSNR / SSIM side by side.

### 6. Infer on a single image

```bash
python src/infer.py \
    --input      path/to/degraded.png \
    --output     restored.png \
    --checkpoint checkpoints/best.pth \
    --ground_truth path/to/clean.png   # optional, to print metrics
```

### 7. Run the Streamlit demo

```bash
streamlit run demo/app.py
```

Open `http://localhost:8501` in your browser:
- Upload a degraded wafer image
- See the restored output side by side
- Optionally upload the ground-truth image for live PSNR / SSIM display
- Download the restored image with one click

---

## Model Architecture

```
Input (3×H×W)
    │
    ├─ Encoder Level 1: DoubleConv(3→32)    MaxPool→
    ├─ Encoder Level 2: DoubleConv(32→64)   MaxPool→
    ├─ Encoder Level 3: DoubleConv(64→128)  MaxPool→
    ├─ Encoder Level 4: DoubleConv(128→256) MaxPool→
    │
    └─ Bottleneck:      DoubleConv(256→512)
    │
    ├─ Decoder Level 4: Up + Skip(256) → DoubleConv(512+256→256)
    ├─ Decoder Level 3: Up + Skip(128) → DoubleConv(256+128→128)
    ├─ Decoder Level 2: Up + Skip(64)  → DoubleConv(128+64→64)
    ├─ Decoder Level 1: Up + Skip(32)  → DoubleConv(64+32→32)
    │
    └─ Output Conv(32→3) + Sigmoid
Output (3×H×W) ∈ [0, 1]
```

~7.7M parameters with base_ch=32.

---

## Loss Function

```
L_total = 1.0 × L1(pred, target)  +  0.5 × GradSim(pred, target)
```

where `GradSim` computes the L1 distance between Sobel gradient maps of the prediction and target — this forces the network to reconstruct sharp edges and fine structural features (critical for defect visibility).

---

## Results (example on synthetic dataset)

| Metric     | Baseline (degraded) | Restored  | Delta   |
|------------|---------------------|-----------|---------|
| PSNR (dB)  | ~22.1               | ~30.4     | +8.3    |
| SSIM       | ~0.62               | ~0.89     | +0.27   |

*Actual numbers depend on training data, epoch count, and degradation severity.*

---

## License

MIT — free to use and adapt for research or production.
