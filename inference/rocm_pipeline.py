"""Future real Diffusers implementation for AMD Radeon through PyTorch/ROCm.

This class never falls back to mock mode. Model loading is explicit and separate
from generation. Image-to-image and product-preservation calls intentionally
remain unimplemented until a real Radeon compatibility session validates them.
"""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any

try:
    from .model_interface import CampaignPipeline
except ImportError:  # Supports direct execution from the inference directory.
    from model_interface import CampaignPipeline


class RocmPipelineError(RuntimeError):
    """Raised when real ROCm inference prerequisites are absent."""


@dataclass(frozen=True)
class RocmPipelineConfig:
    model_id: str
    model_revision: str | None
    model_cache_dir: Path | None
    output_dir: Path
    device: str
    dtype: str
    local_files_only: bool
    ip_adapter_model_id: str | None
    controlnet_model_id: str | None

    @classmethod
    def from_environment(cls) -> "RocmPipelineConfig":
        model_id = os.getenv("MODEL_ID", "").strip()
        if not model_id:
            raise RocmPipelineError("MODEL_ID is required for ROCm mode; no model was loaded.")
        cache = os.getenv("MODEL_CACHE_DIR", "").strip()
        return cls(
            model_id=model_id,
            model_revision=os.getenv("MODEL_REVISION") or None,
            model_cache_dir=Path(cache).expanduser() if cache else None,
            output_dir=Path(os.getenv("OUTPUT_DIR", "outputs")).expanduser(),
            device=os.getenv("DEVICE", "cuda"),
            dtype=os.getenv("DTYPE", "float16"),
            local_files_only=os.getenv("MODEL_LOCAL_FILES_ONLY", "true").lower() not in {"0", "false", "no"},
            ip_adapter_model_id=os.getenv("IP_ADAPTER_MODEL_ID") or None,
            controlnet_model_id=os.getenv("CONTROLNET_MODEL_ID") or None,
        )


class RocmCampaignPipeline(CampaignPipeline):
    def __init__(self, config: RocmPipelineConfig | None = None):
        self.config = config or RocmPipelineConfig.from_environment()
        self._pipeline: Any | None = None
        self._torch: Any | None = None

    @property
    def is_loaded(self) -> bool:
        return self._pipeline is not None

    def load_model(self) -> None:
        """Load a real local/cached image-to-image pipeline or fail clearly."""
        try:
            import torch
        except (ImportError, OSError) as exc:
            raise RocmPipelineError("PyTorch is required for ROCm mode and could not be imported.") from exc
        try:
            from diffusers import AutoPipelineForImage2Image
        except (ImportError, OSError) as exc:
            raise RocmPipelineError("Diffusers is required for ROCm mode and could not be imported.") from exc

        hip_version = getattr(getattr(torch, "version", None), "hip", None)
        if not hip_version:
            raise RocmPipelineError("The installed PyTorch build does not report HIP/ROCm support.")
        if not torch.cuda.is_available() or torch.cuda.device_count() < 1:
            raise RocmPipelineError("PyTorch does not report an available ROCm GPU through torch.cuda.")
        if self.config.device != "cuda" and not self.config.device.startswith("cuda:"):
            raise RocmPipelineError("ROCm PyTorch devices must use DEVICE=cuda or cuda:<index>.")

        dtype = getattr(torch, self.config.dtype, None)
        if dtype is None:
            raise RocmPipelineError(f"Unsupported DTYPE: {self.config.dtype}")

        try:
            pipeline = AutoPipelineForImage2Image.from_pretrained(
                self.config.model_id,
                revision=self.config.model_revision,
                cache_dir=str(self.config.model_cache_dir) if self.config.model_cache_dir else None,
                torch_dtype=dtype,
                local_files_only=self.config.local_files_only,
                use_safetensors=True,
            )
            pipeline = pipeline.to(self.config.device)
        except Exception as exc:
            mode = "local cache" if self.config.local_files_only else "configured source"
            raise RocmPipelineError(
                f"Failed to load real model '{self.config.model_id}' from the {mode}: {exc}"
            ) from exc

        self._torch = torch
        self._pipeline = pipeline

    def analyze_product(self, image_path: Path) -> dict[str, Any]:
        if not image_path.is_file():
            raise RocmPipelineError(f"Product image does not exist: {image_path}")
        raise NotImplementedError("Real product analysis is not implemented; no result was fabricated.")

    def generate_creative_concept(
        self, analysis: dict[str, Any], brief: dict[str, Any]
    ) -> dict[str, Any]:
        raise NotImplementedError("Real creative-concept generation is not implemented.")

    def generate_ad_image(
        self, image_path: Path, concept: dict[str, Any], output_format: str
    ) -> dict[str, Any]:
        if not self.is_loaded:
            raise RocmPipelineError("Call load_model() successfully before real generation.")
        if not image_path.is_file():
            raise RocmPipelineError(f"Input image does not exist: {image_path}")
        # Phase 3: call AutoPipelineForImage2Image with measured prompt, strength,
        # steps, guidance and seed. Add IP-Adapter only when configured and loaded.
        # Product preservation must support a mask/untouched-product composite;
        # ControlNet is optional structural guidance, never a preservation claim.
        raise NotImplementedError("Real image-to-image generation awaits Radeon validation.")

    def generate_campaign_copy(
        self, concept: dict[str, Any], brief: dict[str, Any]
    ) -> dict[str, str]:
        raise NotImplementedError("The image pipeline does not generate campaign copy.")

    def get_device_metrics(self) -> dict[str, Any]:
        if self._torch is None:
            raise RocmPipelineError("Call load_model() before requesting device metrics.")
        torch = self._torch
        index = torch.cuda.current_device()
        properties = torch.cuda.get_device_properties(index)
        metrics: dict[str, Any] = {
            "device_index": int(index),
            "device_name": torch.cuda.get_device_name(index),
            "hip_version": getattr(torch.version, "hip", None),
            "allocated_bytes": int(torch.cuda.memory_allocated(index)),
            "reserved_bytes": int(torch.cuda.memory_reserved(index)),
            "total_memory_bytes": getattr(properties, "total_memory", None),
        }
        try:
            free_bytes, total_bytes = torch.cuda.mem_get_info(index)
            metrics.update({"free_memory_bytes": int(free_bytes), "total_memory_bytes": int(total_bytes)})
        except (AttributeError, RuntimeError, OSError):
            pass
        return metrics

    def health_check(self) -> dict[str, Any]:
        try:
            import torch
        except (ImportError, OSError) as exc:
            return {"status": "fail", "mode": "rocm", "message": f"PyTorch unavailable: {exc}"}
        hip = getattr(getattr(torch, "version", None), "hip", None)
        available = bool(torch.cuda.is_available())
        return {
            "status": "ok" if hip and available else "fail",
            "mode": "rocm",
            "model_loaded": self.is_loaded,
            "hip_version": hip,
            "gpu_available": available,
            "device_count": int(torch.cuda.device_count()) if available else 0,
        }
