# Stack Studio - owner licences and recovery (PRIVATE - keep this repository private)

Everything needed to get Stack Studio running again is in this repository: the program source, its lock secret
(`desktop/lock-secret.js`), the owner tool (`tools/make_licence.py`) and the keys below. Nothing has to be kept anywhere else.

## Issued licence keys

| Issued | Owner | PC (device name) | Machine ID | Expiry | Licence key |
|---|---|---|---|---|---|
| 2026-12-07 | Raj Patil | desktop-js0i57g (Veda office PC) | AFE1-A87D-BE72 | NEVER | `UmFqIFBhdGlsfEFGRTEtQTg3RC1CRTcyfE5FVkVS.3FE2614ADA20BD93E41E0884` |

Setup codes are not listed: each one works for one day only. Make today's code with
`python tools/make_licence.py --reset <machine-id>`.

## If everything is deleted on the PC

1. Install Stack Studio again: download `Stack-Studio-Setup-<version>-owner-lock.exe` from this repository's Releases page and run it (or build it: `desktop/README.md`, "Building the installer").
2. Start it. If the activate page shows the same Machine ID (AFE1-A87D-BE72), paste the key from the table above.
   If Windows was reinstalled or the disk changed, the Machine ID changes: make a new key with
   `python tools/make_licence.py "Raj Patil" <new-machine-id> NEVER` and add a row to the table.
3. Make today's setup code: `python tools/make_licence.py --reset <machine-id>`, enter it with a new password.

The owner password is never stored anywhere readable (only a PBKDF2 hash on the PC). If it is lost, use step 3.
Lock files on the PC: `%APPDATA%\Stack Studio\licence.json`, `users.json`, `%ProgramData%\Stack Studio\owner.json`.
Deleting them only means activating again with the key above and a new setup code.
