# BrandPilot backend

FastAPI service for project configuration, validated uploads, explicit mock
generation, human review, and a disabled-by-default experimental ROCm job API.

Run from this directory with `python -m uvicorn app.main:app --reload`. Storage defaults to `storage/`; uploads are limited to 10 MB and must be valid PNG, JPEG, or WebP images.

Normal startup does not require Torch, Diffusers, ROCm, or a GPU. The
experimental namespace is enabled only with `ENABLE_EXPERIMENTAL_ROCM=true`.
It accepts one active job, lazy-loads the exact validated SDXL revision on an
AMD HIP device, and never falls back to CPU or mock. See
`docs/fastapi-rocm-integration.md` and `.env.radeon.example`.

The real loopback API path completed one Radeon Cloud job in session 2.
Browser-to-cloud transport was not verified because no approved temporary
tunnel endpoint was available.
