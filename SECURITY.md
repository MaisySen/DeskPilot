# Security policy

For DeskPilot vulnerabilities, use **Security → Report a vulnerability** in the DeskPilot repository if available.
Otherwise ask the DeskPilot maintainer for a private channel before sharing details. Keep reports out of public issues.
Include the affected version, operating system, connection mode (USB or paired Wi-Fi), reproduction steps and impact.
Do not include access tokens, pairing keys, calendar URLs or personal session transcripts.

Security fixes target the latest release. Install the latest agent and Android app together when a fix changes both sides.

DeskPilot can run shortcuts and control local applications. Keep the agent on loopback, its key-checked USB tunnel or its
authenticated, pinned-TLS Wi-Fi connection. Custom HTML widgets are sandboxed; they must use the documented widget messaging interface.
