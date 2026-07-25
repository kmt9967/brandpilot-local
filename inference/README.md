# Inference foundation

This directory defines the reusable contract for product analysis, concepts, advertisement images, campaign copy, device metrics, and health checks. `mock_pipeline.py` implements the contract without pretending that image generation or GPU work occurred.

Run `python device_check.py` for a safe inspection. It tolerates missing PyTorch, missing GPUs, unavailable ROCm, and Windows hosts. PyTorch commonly exposes AMD ROCm devices through `torch.cuda`, so `torch.version.hip` is essential context.

No model has been selected or downloaded. A production backend will follow license review, Radeon Cloud validation, model compatibility testing, and repeatable quality and performance measurement.

`rocm_pipeline.py` is the explicit real-mode shell. It requires ROCm PyTorch,
Diffusers, a configured model, and a successful `load_model()` call. Missing
requirements raise clear errors and never select the mock implementation.
