# Roadmap

1. **Foundation:** product shell, validated uploads, mock campaign workflow, review states, and honest system status.
2. **Hardware validation (verified):** Radeon Cloud, persistent storage, ROCm,
   PyTorch device discovery, and safe telemetry passed in session 1.
3. **Model evaluation (baseline verified):** SDXL base image-to-image compatibility
   is measured; license clearance, IP-Adapter, preservation, and quality review remain.
4. **Real inference (partial verification):** the authenticated single-job
   FastAPI-to-Radeon path passed on loopback; official browser transport, TLS,
   authentication, and CORS passed in session 2b.
5. **Browser E2E and evidence:** repeat the browser generation after official
   tunnel DNS is healthy. Session 2c passed fresh-pod bootstrap, authenticated
   loopback startup, and official tunnel activation, but the assigned hostname
   did not resolve publicly. Another paid session is blocked pending an official
   resolution or approved alternative. Browser rendering/persistence QA and
   repeatable latency and memory evidence remain open.
6. **Preservation and optimization:** validate IP-Adapter or mask/compositing
   approaches, quality, text/logo distortion, repeatability, and warm-run reuse.
7. **Product readiness:** authentication, retention controls, export, accessibility audit, deployment documentation, and demo.
