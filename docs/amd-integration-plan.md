# AMD Radeon and ROCm integration plan

Radeon Cloud provides the future controlled validation environment. A compatible Radeon GPU, ROCm runtime, and PyTorch build will be verified before any model is installed or performance claim is made. PyTorch frequently exposes ROCm devices through `torch.cuda`, so detection must include HIP metadata rather than assuming the vendor from an API name.

The planned backend implements the existing `CampaignPipeline` contract with local open-source models for product understanding, image-to-image advertisement creation, and copy support. The core generation workflow cannot rely only on closed-source external APIs because the project’s privacy, offline-control, reproducibility, and Radeon acceleration claims require a real local path.

## Validation stages

- Review model, dataset, and dependency licenses.
- Verify Radeon device, ROCm, PyTorch, and model compatibility.
- Test preprocessing, inference precision, supported operators, and deterministic controls.
- Measure quality and output stability before optimization.
- Optimize batching, attention, precision, memory reuse, and model loading only with evidence.
- Record hardware/software configuration and repeat runs.

Future evidence will cover cold-start time, inference latency, total generation time, VRAM usage, throughput, output stability, peak memory, and repeated-run consistency. Radeon Cloud deployment configuration will be added after model selection. No GPU runtime configuration belongs in the foundation Docker setup.
