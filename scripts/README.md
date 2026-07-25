# Scripts

`check_rc_tunnel_prerequisites.sh` performs a read-only, sanitised check for the
official Radeon Cloud rc-tunnel installer, identity prerequisites, broker
setting presence, local command/version, loopback backend, selected port, and
existing tunnel. It never prints environment values or tunnel configuration.

`download_remote_evidence.py` downloads only allowlisted completed-job evidence
over certificate-verified HTTPS. It accepts the demo token only through
`BRANDPILOT_DEMO_TOKEN`, uses fixed safe filenames, and removes the variable
from its process environment after the attempt.

Future repeatable setup, validation, model-compatibility, and evidence-capture helpers belong here. Scripts must never embed secrets or launch paid GPU resources automatically.
