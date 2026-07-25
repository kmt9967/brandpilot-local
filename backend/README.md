# BrandPilot backend

FastAPI service for project configuration, validated uploads, explicit mock generation, and human review.

Run from this directory with `python -m uvicorn app.main:app --reload`. Storage defaults to `storage/`; uploads are limited to 10 MB and must be valid PNG, JPEG, or WebP images.
