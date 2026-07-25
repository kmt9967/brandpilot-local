import os
from pathlib import Path

APP_MODE = os.getenv("APP_MODE", "mock")
MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE_MB", "10")) * 1024 * 1024
STORAGE_ROOT = Path(os.getenv("STORAGE_ROOT", "storage")).resolve()
CORS_ORIGINS = [item.strip() for item in os.getenv("BACKEND_CORS_ORIGINS", "http://localhost:3000").split(",") if item.strip()]
ALLOWED_TYPES = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}
