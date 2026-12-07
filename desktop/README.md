# Stack Studio desktop program

The same Stack Studio as the website, packed as a Windows program for Veda staff.

- Installs like normal software: Start menu entry, desktop shortcut, its own window.
- Works with no internet. three.js and the fonts are packed inside; nothing is fetched from the web
  (the program blocks any attempt, and the test checks it).
- No sign-in.
- **Start screen** when the program opens: New design by type (self-supported, structure supported, guyed),
  Open design, and Recent designs. The **New design** window takes the design name, job details and type,
  starts from standard values or a copy of a saved design, and saves to a folder the user chooses (Browse).
  File > Close design returns to the start screen.
- **File** menu: New, Open, Open recent, Save (Ctrl+S), Save as, Export Word report, Print report.
- Designs save as `.stack` files wherever you choose. A `.stack` file is the same JSON as the web
  **Export** (`.stack.json`), so files move freely between the website and the program.
  Double-clicking a `.stack` file opens it in Stack Studio.
- Asks before closing, or opening another design, when there are unsaved changes (`*` in the title).
- Word report, DXF and STAAD downloads open a normal Windows Save dialog.

The calculation engine is not changed by any of this. `prepare.js` copies `../stack-studio.html`
unchanged apart from the three swaps listed at the top of that file.

## Files

| File | What it does |
|---|---|
| `main.js` | The program: window, menus, Open/Save, Save dialogs, offline guard |
| `preload.js` | The only link between the page and the program (no file access for the page) |
| `desktop-host.js` | Runs inside the page: skips sign-in, connects the File menu |
| `start-screen.js` | Runs inside the page: start screen and New design window |
| `prepare.js` | Builds `app/` from `../stack-studio.html` for offline use; fails if anything still loads from the internet |
| `test-desktop.js` | Runs the real program and checks 42 things (see the top of the file) |
| `build/icon.ico` | Program icon (Veda mark) |

## Build the installer (Windows, office computer)

Needs Node.js once. In Command Prompt:

```
cd <your copy of the stack-studio repository>\desktop
npm install
npm run dist
```

The installer appears as `desktop\dist\Stack-Studio-Setup-<version>.exe`.

`npm run dist` refuses to build if the engine version in `../stack-studio.html` and the version in
`package.json` differ, so update `"version"` in `package.json` with each release.

## Building the installer on Linux

Works with Wine installed. If Wine fails on the build machine (for example "free(): invalid pointer"), extract the
uninstaller without Wine:

```
node patch-builder.js
SS_NO_WINE=1 npm run dist
```

## Owner lock

Only the owner can open the program. Before any Stack Studio window, a sign-in window shows one of four pages
(`ownerlock.js` `state()`): **activate** (Machine ID + licence key), **setup** (owner from the licence, setup code,
password), **login**, or **denied** (another Windows user, or an expired licence - this one offers a new-key box).

- Licence key (owner only): `python tools/make_licence.py "Raj Patil" <machine-id> NEVER` (or `YYYY-MM-DD`)
- Setup code for creating the owner / resetting the password (this PC, today only): `python tools/make_licence.py --reset <machine-id>`
- Files: `%APPDATA%\Stack Studio\licence.json`, `users.json` (HMAC-sealed per machine; PBKDF2-SHA256 250 000 rounds)
  and `%ProgramData%\Stack Studio\owner.json` (the Windows account the program is locked to).
- 5 wrong passwords or setup codes lock for 5 minutes. A new licence key wipes the owner account.
- The secret (`lock-secret.js`) is Stack Studio's own. `tools/` is outside `desktop/` and never packed.
- Tests: `node test-lock.js` (attack paths), `xvfb-run -a node test-lock-ui.js` (the sign-in window).
  `test-desktop.js` runs the source folder with the lock off (`STACK_DESKTOP_TEST_NO_LOCK=1`, ignored by the installed program).

## Run and test without installing

```
npm start          (runs the program from the source)
npm test           (runs the 42 automated checks)
```

## Releasing a new version

1. Make and check the change as usual (`RELEASE.md`), so `../stack-studio.html` is the new build.
2. Set `"version"` in `desktop/package.json` to the new engine version.
3. `npm test`, then `npm run dist`.
4. Copy `Stack-Studio-Setup-<version>.exe` to the office installer folder.

## Not done yet

- **Automatic updates.** Staff reinstall from the installer folder for now.
- **Code signing.** The installer is not signed, so Windows SmartScreen shows "Windows protected
  your PC" the first time. Click **More info**, then **Run anyway**. A code-signing certificate
  removes this. It costs money and needs a company identity check.
- **SolidWorks link.** This is the next step and builds on this program.
