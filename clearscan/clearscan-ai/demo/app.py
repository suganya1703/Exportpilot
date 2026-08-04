"""
app.py — ClearScan AI Streamlit Demo
======================================
Upload a degraded semiconductor inspection image and get the AI-restored
version back in real time. Optionally upload the clean ground truth to
compute PSNR / SSIM improvement.

Run:
    streamlit run demo/app.py
    streamlit run demo/app.py -- --checkpoint checkpoints/best.pth
"""

import argparse
import io
import sys
import time
from pathlib import Path

import cv2
import numpy as np
import streamlit as st
import torch
from PIL import Image

# ---- Make sure src/ is importable when launching from any working dir ----
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from src.model import ClearScanUNet


# ---------------------------------------------------------------------------
# Page config  (must be first Streamlit call)
# ---------------------------------------------------------------------------

st.set_page_config(
    page_title="ClearScan AI — Wafer Restoration",
    page_icon="🔬",
    layout="wide",
)


# ---------------------------------------------------------------------------
# CSS — minimal dark-themed styling
# ---------------------------------------------------------------------------

st.markdown("""
<style>
    .block-container { padding-top: 1.5rem; }
    .metric-box {
        background: #1e1e2e;
        border-radius: 8px;
        padding: 12px 16px;
        text-align: center;
    }
    .metric-label { font-size: 0.8rem; color: #aaa; margin-bottom: 2px; }
    .metric-value { font-size: 1.5rem; font-weight: 700; color: #e0e0e0; }
    .metric-delta { font-size: 0.85rem; margin-top: 2px; }
    .green  { color: #4caf50; }
    .red    { color: #f44336; }
    .yellow { color: #ffeb3b; }
</style>
""", unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def load_model(checkpoint_path: str, base_ch: int, device: torch.device) -> ClearScanUNet:
    model = ClearScanUNet(in_channels=3, out_channels=3, base_ch=base_ch).to(device)
    model.eval()
    if checkpoint_path and Path(checkpoint_path).exists():
        ckpt = torch.load(checkpoint_path, map_location=device)
        model.load_state_dict(ckpt['model_state'])
    return model


@st.cache_resource(show_spinner=False)
def get_model(checkpoint_path: str, base_ch: int) -> tuple:
    device = torch.device(
        'cuda' if torch.cuda.is_available() else
        'mps'  if torch.backends.mps.is_available() else
        'cpu'
    )
    model = load_model(checkpoint_path, base_ch, device)
    return model, device


def pil_to_float(pil_img: Image.Image, size: int | None) -> np.ndarray:
    """PIL RGB → float32 H×W×3 in [0,1], optionally resized."""
    rgb = np.array(pil_img.convert('RGB'), dtype=np.float32) / 255.0
    if size is not None:
        rgb = cv2.resize(rgb, (size, size), interpolation=cv2.INTER_AREA)
    return rgb


def float_to_pil(arr: np.ndarray) -> Image.Image:
    """float32 H×W×3 in [0,1] → PIL Image."""
    return Image.fromarray((arr * 255).clip(0, 255).astype(np.uint8))


@torch.no_grad()
def restore(model: ClearScanUNet, img: np.ndarray,
            device: torch.device) -> tuple[np.ndarray, float]:
    """Run model inference. Returns (restored_np, elapsed_ms)."""
    t  = torch.from_numpy(img.transpose(2, 0, 1)).unsqueeze(0).to(device)
    t0 = time.time()
    out = model(t)
    elapsed = (time.time() - t0) * 1000
    return out.squeeze(0).cpu().permute(1, 2, 0).numpy(), elapsed


def compute_metrics(pred: np.ndarray, gt: np.ndarray) -> dict:
    from skimage.metrics import peak_signal_noise_ratio as psnr_fn
    from skimage.metrics import structural_similarity    as ssim_fn
    p8 = (pred * 255).clip(0, 255).astype(np.uint8)
    g8 = (gt   * 255).clip(0, 255).astype(np.uint8)
    psnr = float(psnr_fn(g8, p8, data_range=255))
    ssim = float(ssim_fn(g8, p8, data_range=255, channel_axis=2, win_size=7))
    return {'psnr': psnr, 'ssim': ssim}


def img_to_bytes(pil_img: Image.Image, fmt: str = 'PNG') -> bytes:
    buf = io.BytesIO()
    pil_img.save(buf, format=fmt)
    return buf.getvalue()


def delta_html(delta: float, fmt: str = '.3f') -> str:
    cls = 'green' if delta >= 0 else 'red'
    sign = '+' if delta >= 0 else ''
    return f'<span class="{cls}">{sign}{delta:{fmt}}</span>'


# ---------------------------------------------------------------------------
# Sidebar — configuration
# ---------------------------------------------------------------------------

def sidebar_config() -> argparse.Namespace:
    st.sidebar.image("https://upload.wikimedia.org/wikipedia/commons/thumb/"
                     "8/8b/Wafer_2_Crop.jpg/320px-Wafer_2_Crop.jpg",
                     caption="Semiconductor wafer", use_container_width=True)

    st.sidebar.title("⚙️ Configuration")

    checkpoint = st.sidebar.text_input(
        "Checkpoint path", value="checkpoints/best.pth",
        help="Relative or absolute path to the .pth checkpoint file")

    img_size_option = st.sidebar.selectbox(
        "Processing size (px)", options=["Original", "128", "256", "512"],
        index=2, help="Resize image before inference. 'Original' uses native resolution.")

    img_size = None if img_size_option == "Original" else int(img_size_option)

    base_ch = st.sidebar.select_slider(
        "Model base channels", options=[16, 32, 64], value=32,
        help="Must match the value used during training")

    st.sidebar.markdown("---")
    st.sidebar.markdown(
        "**ClearScan AI** — AI-Based Restoration of Degraded Images "
        "for Semiconductor Inspection\n\n"
        "_Team: Silicon Soup_  |  KLA Hackathon")

    ns = argparse.Namespace(
        checkpoint=checkpoint,
        img_size=img_size,
        base_ch=base_ch,
    )
    return ns


# ---------------------------------------------------------------------------
# Main app
# ---------------------------------------------------------------------------

def main() -> None:
    # Header
    col_logo, col_title = st.columns([1, 8])
    with col_logo:
        st.markdown("## 🔬")
    with col_title:
        st.title("ClearScan AI — Semiconductor Image Restoration")
        st.caption("AI-Based Restoration of Degraded Wafer / Chip Inspection Images | Team: Silicon Soup")

    st.divider()

    cfg = sidebar_config()

    # ---- Model loading ----
    with st.spinner("Loading model …"):
        model, device = get_model(cfg.checkpoint, cfg.base_ch)

    ckpt_exists = Path(cfg.checkpoint).exists()
    if ckpt_exists:
        st.success(f"Model loaded from `{cfg.checkpoint}` on **{device}**", icon="✅")
    else:
        st.warning(
            f"Checkpoint `{cfg.checkpoint}` not found. "
            "Running with **random weights** — train the model first.",
            icon="⚠️")

    # ---- Upload section ----
    col_up1, col_up2 = st.columns(2)
    with col_up1:
        deg_file = st.file_uploader(
            "📤 Upload degraded image", type=['png', 'jpg', 'jpeg', 'tif', 'tiff'],
            help="Noisy / blurry / low-resolution semiconductor inspection image")

    with col_up2:
        gt_file = st.file_uploader(
            "📤 Upload ground-truth image *(optional)*",
            type=['png', 'jpg', 'jpeg', 'tif', 'tiff'],
            help="Clean reference image used to compute PSNR / SSIM metrics")

    if deg_file is None:
        st.info("Upload a degraded image above to get started.", icon="👆")
        return

    # ---- Process ----
    deg_pil   = Image.open(deg_file)
    deg_np    = pil_to_float(deg_pil, cfg.img_size)

    with st.spinner("Restoring image …"):
        restored_np, elapsed_ms = restore(model, deg_np, device)

    # Resize display images to same size for PIL
    deg_display      = float_to_pil(deg_np)
    restored_display = float_to_pil(restored_np)

    # ---- Side-by-side display ----
    st.subheader("Results")
    img_cols = st.columns(2 if gt_file is None else 3)

    with img_cols[0]:
        st.markdown("**Degraded Input**")
        st.image(deg_display, use_container_width=True)

    with img_cols[1]:
        st.markdown("**Restored Output**")
        st.image(restored_display, use_container_width=True)

    if gt_file is not None:
        gt_pil = Image.open(gt_file)
        gt_np  = pil_to_float(gt_pil, cfg.img_size)
        with img_cols[2]:
            st.markdown("**Ground Truth**")
            st.image(float_to_pil(gt_np), use_container_width=True)

    # ---- Inference timing ----
    st.caption(f"⏱ Inference time: {elapsed_ms:.1f} ms on {device}")

    # ---- Metrics ----
    if gt_file is not None:
        st.subheader("Quality Metrics")

        baseline  = compute_metrics(deg_np,      gt_np)
        improved  = compute_metrics(restored_np, gt_np)

        m_cols = st.columns(4)
        metrics_data = [
            ("Baseline PSNR",  f"{baseline['psnr']:.2f} dB", None),
            ("Restored PSNR",  f"{improved['psnr']:.2f} dB",
             f"{improved['psnr'] - baseline['psnr']:+.2f} dB"),
            ("Baseline SSIM",  f"{baseline['ssim']:.4f}",   None),
            ("Restored SSIM",  f"{improved['ssim']:.4f}",
             f"{improved['ssim'] - baseline['ssim']:+.4f}"),
        ]
        for col, (label, value, delta) in zip(m_cols, metrics_data):
            with col:
                st.metric(label=label, value=value, delta=delta)

    # ---- Download button ----
    st.subheader("Download")
    restored_bytes = img_to_bytes(restored_display, fmt='PNG')
    st.download_button(
        label="⬇️ Download Restored Image (PNG)",
        data=restored_bytes,
        file_name="clearscan_restored.png",
        mime="image/png",
        type="primary",
    )

    # ---- Tech info expander ----
    with st.expander("ℹ️ About the model"):
        st.markdown("""
        **Architecture**: U-Net style encoder-decoder with 4 levels and skip connections.
        - Base channels: configurable (default 32 → 64 → 128 → 256 → 512 bottleneck)
        - Loss: L1 (pixel fidelity) + Gradient Similarity (edge / defect preservation)
        - Optimizer: Adam with Cosine Annealing LR schedule

        **Degradation types handled**:
        - Gaussian sensor noise
        - Gaussian / motion blur (focus issues, vibration)
        - Resolution loss (aliasing from low-res imaging)

        **Team**: Silicon Soup | **Hackathon**: KLA — AI-Based Restoration of Degraded Images
        """)


if __name__ == '__main__':
    main()
