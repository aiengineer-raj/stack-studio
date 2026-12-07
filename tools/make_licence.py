"""Stack Studio owner tool - KEEP PRIVATE. Never packed into the program (electron-builder packs only the files
listed in desktop/package.json "files"; tools/ is outside desktop/ altogether).

    python tools/make_licence.py <user> <machine-id> [YYYY-MM-DD|NEVER]   -> prints a licence key
    python tools/make_licence.py --reset <machine-id>                     -> prints today's setup code
    python tools/make_licence.py --reset <machine-id> --day 2026-12-08    -> setup code for another day

Uses Stack Studio's own secret (desktop/lock-secret.js), not vedafem's. Same algorithm as desktop/ownerlock.js.
"""
import base64, datetime, hashlib, hmac, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
_env = (os.environ.get("STACK_LOCK_SECRET") or "").strip()
if _env:
    SECRET = bytes.fromhex(_env)
else:
    # dev fallback for self-tests: evaluate the committed dev lock-secret.js through node
    import subprocess
    _js = os.path.join(HERE, "..", "desktop", "lock-secret.js")
    _hex = subprocess.check_output(["node", "-e", f"process.stdout.write(require({_js!r}).toString('hex'))"], text=True).strip()
    SECRET = bytes.fromhex(_hex)
MID = re.compile(r"^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$")


def _b64e(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def make_key(user: str, machine: str, expiry: str = "NEVER", secret: bytes = SECRET) -> str:
    machine = machine.strip().upper()
    if not MID.match(machine):
        raise SystemExit(f"machine id must look like XXXX-XXXX-XXXX, got {machine!r}")
    expiry = expiry.strip().upper()
    if expiry != "NEVER":
        datetime.date.fromisoformat(expiry)
    if not user.strip() or "|" in user:
        raise SystemExit("user name must not be empty or contain '|'")
    payload = _b64e(f"{user.strip()}|{machine}|{expiry}".encode("utf-8"))
    return payload + "." + hmac.new(secret, ("KEY|" + payload).encode(), hashlib.sha256).hexdigest()[:24].upper()


def setup_code(machine: str, day: str | None = None, secret: bytes = SECRET) -> str:
    day = day or datetime.date.today().isoformat()
    h = hmac.new(secret, f"RESET|{machine.strip().upper()}|{day}".encode(), hashlib.sha256).hexdigest()[:12].upper()
    return "-".join(h[i:i + 4] for i in range(0, 12, 4))


def main(argv):
    if len(argv) >= 2 and argv[0] == "--reset":
        day = argv[argv.index("--day") + 1] if "--day" in argv else None
        print(setup_code(argv[1], day)); return 0
    if len(argv) in (2, 3) and not argv[0].startswith("-"):
        print(make_key(argv[0], argv[1], argv[2] if len(argv) == 3 else "NEVER")); return 0
    print(__doc__); return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
