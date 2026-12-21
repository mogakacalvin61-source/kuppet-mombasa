# KUPPET Mombasa Branch website

Separate from CM SMS (C:\Projects\cm-sms). Do not touch the CM SMS repo from here.

- Static HTML/CSS/JS. All content lives in `data.js`.
- Officials' names, contacts, events and BBF amounts are deliberately left blank for the branch to fill.
- Hero image: `assets/hero/mombasa-tusks.jpg` (owner's photo).
- `google-sheet/*.gs` are Google Apps Script back ends: registrations, help forms (confidential forms need `CONFIDENTIAL_SHEET_ID`), news feed, and a Claude chat proxy.
- Preview: `kuppet-mombasa` on port 5181 (`.claude/launch.json`).
- Sister site: C:\Projects\kuppet-kisii (port 5180).

## Rules
- Real union names and branding: never publish as an artifact or to any host; the owner/branch decides hosting.
- Never put API keys in the site files.
- Write code fresh; do not copy from other branch websites.
- Git repo, private on GitHub: https://github.com/mogakacalvin61-source/kuppet-mombasa (branch main). Pushing is the owner's call.
