import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.routes import router
from app.core.config import CORS_ORIGINS, STORAGE_ROOT

logging.basicConfig(level=logging.INFO, format='{"time":"%(asctime)s","level":"%(levelname)s","logger":"%(name)s","message":"%(message)s"}')
app = FastAPI(title="BrandPilot Local API", version="0.1.0", description="Explicit mock-mode campaign workflow")
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_credentials=False, allow_methods=["GET", "POST", "PATCH", "OPTIONS"], allow_headers=["*"])
STORAGE_ROOT.mkdir(parents=True, exist_ok=True)
app.mount("/assets", StaticFiles(directory=STORAGE_ROOT / "projects"), name="assets")
app.include_router(router)
