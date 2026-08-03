# Judging evidence map

| Judging topic | Demonstration | Evidence | Boundary |
|---|---|---|---|
| Product value | Campaign setup, formats, review workflow | Local app and premium redesign screenshots | Mock results are disclosed |
| Multimodal input | Validated rights-safe product image upload | Frontend/backend tests and local demo | No client assets |
| AMD hardware | Radeon device, HIP, PyTorch, 48 GiB reported memory | Session 1/2 results and sanitized metadata | Controlled cloud sessions |
| Real generation | SDXL image-to-image output | Session 1/2 generated output, metadata, SHA-256 | Not browser-rendered E2E |
| Backend integration | Authenticated one-job FastAPI worker | Session 2 loopback result and 68 tests | Experimental and opt-in |
| Security | Bearer auth, loopback bind, explicit CORS, protected fetch | Architecture, tests, runtime scripts | Temporary demo auth only |
| Reliability | Failed-load discard and interrupted-job recovery | Backend regression tests | Local tests plus prior cloud observation |
| UX quality | Responsive homepage, studio, results, accessibility | Premium redesign evidence and 14 frontend tests | Local application |
| Human control | Approve/reject/needs-changes and persistence | Local demo and API tests | Real browser review not completed |
| Honest engineering | Final official DNS gate and safe shutdown | Session 3 DNS JSON and destroyed screenshot | No unofficial workaround |
| Future differentiation | IP-Adapter plus masking/compositing evaluation | Roadmap | Planned, not validated |

## Core links

- `README.md`
- `docs/architecture.md`
- `docs/radeon-session-1-results.md`
- `docs/radeon-session-2-results.md`
- `docs/radeon-session-3-results.md`
- `evidence/radeon-session-1/`
- `evidence/radeon-session-2/`
- `evidence/radeon-session-3/`

Every spoken claim should map to one row. If evidence is absent or its boundary
is narrower, use the narrower wording.
