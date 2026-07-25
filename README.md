# BrandPilot Local

> A private multimodal campaign creation studio powered by AMD Radeon GPUs and ROCm.

BrandPilot Local is a production-minded foundation for the **AMD AI DevMaster Hackathon, Track 1 — Development of Multimodal Content Creation Tools**. It turns one product asset and a campaign brief into multiple reviewable, platform-ready creative concepts. The web application still runs in explicit mock mode, while a separate controlled Radeon Cloud smoke test has now verified real local image-to-image inference.

## Status

| Capability | Current state |
|---|---|
| Current mode | Mock |
| AMD Radeon Cloud smoke test | Verified |
| ROCm/PyTorch device detection | Verified |
| Real visual generation | Verified in a controlled Radeon Cloud smoke test |
| Web application real-inference integration | Not yet completed |
| IP-Adapter product preservation | Not yet validated |

The verified run used one AMD Radeon `gfx1100` GPU, PyTorch/HIP, and SDXL
image-to-image at 768 × 768. See
[docs/radeon-session-1-results.md](docs/radeon-session-1-results.md) and the
sanitized [evidence](evidence/radeon-session-1/). This is not a production
readiness or commercial-license-clearance claim.

## Why it exists

Small brand and creative teams need fast campaign iteration without automatically sending sensitive assets to external services. BrandPilot Local is designed for a future local-first pipeline with asset analysis, creative concepts, visual generation, campaign copy, and human approval on AMD Radeon hardware.

Target users include independent brands, in-house marketing teams, creative studios, and privacy-conscious product teams. Scenarios include product launches, social campaigns, promotional sales, and cross-format brand adaptation.

## Current features

- Responsive Next.js creative-studio interface
- Validated product image upload and preview
- Campaign project configuration
- FastAPI API with JSON persistence and protected image handling
- Four clearly disclosed mock campaign results
- Approve, reject, needs-changes, copy editing, and mock regeneration
- Live backend health and honest system status
- Accessible controls, loading, error, empty, and confirmation states
- Future inference contracts and safe device inspection

Planned features include local open-source visual models, Radeon/ROCm validation, preprocessing, output export, repeatable performance evidence, and optional short promotional animation.

## Architecture

The Next.js frontend calls a FastAPI service. The service validates assets, persists project state locally, and invokes a swappable inference interface. The current implementation uses `MockCampaignPipeline`; a future ROCm-backed implementation will honor the same contract. Human review remains a required step before export. See [docs/architecture.md](docs/architecture.md).

```
frontend/   Next.js App Router UI
backend/    FastAPI API, services, storage, tests
inference/  Device checks and future model interface
docs/       Architecture, safety, data, demo, and roadmap
examples/   Rights-safe example guidance
scripts/    Local helper scripts
```

## Local setup

Requirements: Node.js 20+, npm, and Python 3.12 (the code is also tested where noted in validation reports).

```powershell
Copy-Item .env.example .env.local
cd frontend
npm install
npm run dev
```

In another terminal:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Frontend: `http://localhost:3000`. Backend docs: `http://localhost:8000/docs`.

## Docker

`docker compose up --build` starts the frontend on port 3000 and backend on port 8000. GPU runtime and ROCm images are deliberately not configured. Radeon Cloud deployment configuration will follow model selection.

## Environment

Copy `.env.example` locally. `NEXT_PUBLIC_API_BASE_URL` selects the API, `BACKEND_CORS_ORIGINS` configures browser origins, `MAX_UPLOAD_SIZE_MB` defaults to 10, and `STORAGE_ROOT` selects local persistence. Never commit real `.env` files.

## API overview

- `GET /health`, `GET /system-info`
- `POST /projects`, `GET /projects/{id}`
- `POST /projects/{id}/assets`, `POST /projects/{id}/generate`
- `POST /projects/{id}/results/{result_id}/review`
- `PATCH /projects/{id}/results/{result_id}`
- `POST /projects/{id}/results/{result_id}/regenerate`

Accepted uploads: PNG, JPEG, and WebP, up to 10 MB by default. Original filenames are never trusted.

## AMD, ROCm, and responsible use

The validated standalone pipeline uses PyTorch with ROCm to expose Radeon
devices through its `torch.cuda` API. One SDXL image-to-image run completed on
Radeon Cloud with measured timing and memory. Application integration, product
preservation, output quality thresholds, repeatability, and optimization remain
open work.

Generated media must stay disclosed, use rights-cleared source assets, avoid misleading product or safety claims, and pass human review. See [docs/responsible-ai.md](docs/responsible-ai.md) and [docs/data-handling.md](docs/data-handling.md).

## Roadmap and team

The roadmap moves from this honest mock foundation to device validation, model evaluation, real local generation, optimization, evidence capture, and export. See [docs/roadmap.md](docs/roadmap.md).

**BrandPilot Local**

- Talal Khawaja — Project lead, application development, integration, technical documentation, and demo preparation.
- Aqeela Urooj — Product testing, output review, usability feedback, and documentation review.

No final license has been selected. Model, dataset, dependency, and sample-asset rights must be reviewed first; see [LICENSE-REVIEW.md](LICENSE-REVIEW.md).
