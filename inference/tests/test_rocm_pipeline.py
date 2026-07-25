from pathlib import Path
import sys

import pytest

sys.path.insert(0, str(Path(__file__).parents[1]))

from rocm_pipeline import RocmCampaignPipeline, RocmPipelineConfig, RocmPipelineError


def test_configuration_requires_model_id(monkeypatch):
    monkeypatch.delenv("MODEL_ID", raising=False)
    with pytest.raises(RocmPipelineError, match="MODEL_ID is required"):
        RocmPipelineConfig.from_environment()


def test_real_pipeline_never_generates_before_loading(tmp_path):
    config = RocmPipelineConfig(
        model_id="local-test-model",
        model_revision=None,
        model_cache_dir=tmp_path,
        output_dir=tmp_path / "outputs",
        device="cuda",
        dtype="float16",
        local_files_only=True,
        ip_adapter_model_id=None,
        controlnet_model_id=None,
    )
    pipeline = RocmCampaignPipeline(config)
    image = tmp_path / "input.png"
    image.write_bytes(b"test")
    with pytest.raises(RocmPipelineError, match=r"load_model\(\)"):
        pipeline.generate_ad_image(image, {}, "Instagram Square")
