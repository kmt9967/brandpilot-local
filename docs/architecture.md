# Architecture

BrandPilot Local separates the user experience, validated persistence, and inference so a future Radeon backend can replace mock behavior behind a stable interface.

```mermaid
flowchart LR
  U["User"] --> F["Next.js frontend"]
  F --> B["FastAPI backend"]
  B --> V["Asset validation"]
  V --> P["Asset preprocessing"]
  P --> I["AMD Radeon inference service<br/>Planned — not connected in the foundation version"]
  I --> O["Campaign outputs"]
  O --> H["Human review"]
  H --> E["Export"]
```

The browser never accesses storage directly. FastAPI validates media type, extension mapping, file signature, size, and image decoding, then assigns a UUID filename inside a project-specific directory. JSON persistence sits behind a service boundary.

The inference contract covers analysis, creative concepts, visual generation, campaign copy, metrics, and health. Mock mode returns disclosures and no device data. The future service will preprocess assets and call rights-reviewed open-source models through PyTorch/ROCm.
