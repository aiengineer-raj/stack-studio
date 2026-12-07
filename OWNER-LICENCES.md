# Stack Studio - owner licences and recovery (PRIVATE - keep this repository private)

## The secret is NOT in this repository

Stack Studio's lock secret is kept in two places only:
- the **`STACK_LOCK_SECRET`** GitHub Actions secret (Settings -> Secrets and variables -> Actions), used by the automatic build;
- **your phone** (store the 64-character value Raj was given).

It is never committed here and is not in the program source, so having this repository does not reveal it.
The build obfuscates the secret into the program. `tools/make_licence.py` reads it from `STACK_LOCK_SECRET`.

## Issued licence keys

A licence key is an HMAC output, not the secret, and works on one PC only - safe to keep here for recovery.

| Issued | Owner | PC (device name) | Machine ID | Expiry | Licence key |
|---|---|---|---|---|---|
| 2026-12-07 | Raj Patil | desktop-js0i57g (Veda office PC) | AFE1-A87D-BE72 | NEVER | `UmFqIFBhdGlsfEFGRTEtQTg3RC1CRTcyfE5FVkVS.D92F3CE0B70FE90EAB92A012` |

(These keys match the **new** secret. Keys made with the old secret no longer work.)

## If everything is deleted on the PC

1. Install Stack Studio again: download `Stack-Studio-Setup-<version>-owner-lock.exe` from this repository's Releases page and run it.
2. Start it. If the Machine ID is still AFE1-A87D-BE72, paste the key above. If Windows was reinstalled or the disk
   changed, the Machine ID changes: set `STACK_LOCK_SECRET` to the secret from your phone and run
   `STACK_LOCK_SECRET=<secret> python tools/make_licence.py "Raj Patil" <new-machine-id> NEVER`, then add a row above.
3. Make today's setup code: `STACK_LOCK_SECRET=<secret from your phone> python tools/make_licence.py --reset <machine-id>`,
   enter it with a new password.

To make keys or setup codes you need the secret from your phone (or the GitHub Actions secret). Without it, no new
key or code can be made - which is the point. The owner password is never stored (only a PBKDF2 hash on the PC).
