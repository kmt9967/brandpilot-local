# Radeon Cloud session 2c evidence

This directory is reserved for sanitised evidence from the single Session 2c
browser-completion attempt.

Expected direct-download files after a successful job:

- `system-status.json`
- `job-metadata.json`
- `result-metadata.json`
- `generated-output.png`
- `review-state.json`
- `hashes.json`
- optional `evidence-bundle.zip`

Expected sanitised screenshots cover official tunnel status, Radeon connection,
real loading/generation progress, diffusion steps, duplicate rejection,
completed output, measured metadata, approved review, refresh restoration, and
the final no-active-instance state.

Every retained screenshot receives a SHA-256 entry. Do not store tunnel URLs,
access tokens, authorisation headers, emails, account or instance identifiers,
internal hosts, private paths, browser state, raw logs, environment dumps,
wheelhouse files, model caches, weights, or client assets here.

Until the cloud attempt completes, this README is preparation only and makes no
generation or browser-verification claim.
