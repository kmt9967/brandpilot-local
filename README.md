# BrandPilot Local

![BrandPilot Local premium creative workspace](evidence/frontend-premium-redesign/screenshots/home-desktop.png)

> A private multimodal campaign creation studio powered by AMD Radeon GPUs and ROCm.

BrandPilot Local is a production-minded foundation for the **AMD AI DevMaster Hackathon, Track 1 — Development of Multimodal Content Creation Tools**. It turns one product asset and a campaign brief into multiple reviewable, platform-ready creative concepts. The web application still runs in explicit mock mode, while a separate controlled Radeon Cloud smoke test has now verified real local image-to-image inference.

## Status

| Capability | Current state |
|---|---|
| Current mode | Mock |
| AMD Radeon Cloud smoke test | Verified |
| ROCm/PyTorch device detection | Verified |
| Real visual generation | Verified in a controlled Radeon Cloud smoke test |
| Web application real-inference integration | Implemented; real loopback cloud path verified |
| Browser-to-cloud real-inference E2E | Incomplete; final Session 3 retry blocked by official tunnel DNS |
| IP-Adapter product preservation | Not yet validated |

> **Final retry complete:** Do not launch another paid Radeon Cloud browser-E2E
> session for this submission. Session 3 reproduced the official public DNS
> failure under a five-minute gate and activated the honest fallback submission
> plan. See
> [docs/radeon-tunnel-dns-support.md](docs/radeon-tunnel-dns-support.md).

The verified runs used AMD Radeon GPUs, PyTorch/HIP, and SDXL image-to-image
at 768 × 768. The application-integrated run completed through authenticated
FastAPI on cloud loopback. Session 2b verified the official browser transport,
TLS, authentication, CORS, project creation, and upload, but it did not
complete a browser-rendered generation. Session 2c successfully restored the
exact non-Torch runtime, started the authenticated loopback API, and activated
official `rc-tunnel 0.3.0`; the assigned public hostname did not resolve from
Chrome or Windows, so authentication, CORS, and generation were not reachable
through that session's public edge. The final bounded Session 3 retry on
2026-08-03 reproduced that DNS failure before model loading, stopped all
services, destroyed its single instance, and activated the fallback submission
plan. See
[docs/radeon-session-1-results.md](docs/radeon-session-1-results.md) and the
session 2 [results](docs/radeon-session-2-results.md) and sanitized
[evidence](evidence/radeon-session-2/), plus the Session 2c
[results](docs/radeon-session-2c-results.md), plus Session 3
[results](docs/radeon-session-3-results.md) and sanitized
[evidence](evidence/radeon-session-3/). This is not a production readiness or
commercial-license-clearance claim.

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
- Experimental authenticated FastAPI-to-ROCm worker with explicit browser opt-in

Planned features include local open-source visual models, Radeon/ROCm validation, preprocessing, output export, repeatable performance evidence, and optional short promotional animation.

## Architecture

The Next.js frontend calls a FastAPI service. Mock mode remains the default.
An explicit experimental mode connects at runtime to an authenticated Radeon
worker, persists project state, and executes a single serialized ROCm job.
Human review remains required before export. See [docs/architecture.md](docs/architecture.md).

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

The validated pipeline uses PyTorch with ROCm to expose Radeon devices through
its `torch.cuda` API. Standalone and authenticated FastAPI SDXL image-to-image
runs completed on Radeon Cloud. Official tunnel installation and activation
are verified, while Session 3 confirmed the assigned public edge still lacked
DNS. Full browser generation, product preservation, output quality thresholds,
repeatability, and optimization remain open work.

Generated media must stay disclosed, use rights-cleared source assets, avoid misleading product or safety claims, and pass human review. See [docs/responsible-ai.md](docs/responsible-ai.md) and [docs/data-handling.md](docs/data-handling.md).

## Roadmap and team

The roadmap moves from this honest mock foundation to device validation, model evaluation, real local generation, optimization, evidence capture, and export. See [docs/roadmap.md](docs/roadmap.md).

**BrandPilot Local**

- Talal Khawaja — Project lead, application development, integration, technical documentation, and demo preparation.
- Aqeela Urooj — Product testing, output review, usability feedback, and documentation review.

No final license has been selected. Model, dataset, dependency, and sample-asset rights must be reviewed first; see [LICENSE-REVIEW.md](LICENSE-REVIEW.md).
