# Stack Studio

Steel chimney design tool for Veda Engineering, to IS 6533 (Part 1 and 2), IS 875 (Part 3), IS 1893 and IS 800.
It is one HTML file that runs in the browser. It covers self-supported, tied, structure supported (square, tapered,
three-leg) and guyed stacks, with a 3D model, optimisers, a printed report and a Word report.

Current version: see `ENGINE_VERSION` in `_blk1.js`, and `CHANGELOG.md` for what each version changed.

## What is in this folder

| File or folder | What it is |
|---|---|
| `_blk1.js` | The calculation engine: every formula and check. |
| `_blk3.js` | The screen: inputs, tabs, 3D view, report, Word export. |
| `stack-studio.v262.html` | The page shell (layout and styles) that the two files above are put into. |
| `assemble.py` | Builds `stack-studio.html` from the three files above. |
| `stack-studio.html` | The built tool. This is the file that goes on the website. |
| `regression.js`, `sreg2.js`, `staad-compare.js` | Checks against past jobs and STAAD (see below). |
| `verification/` | The verification set: 44 checks against hand calculations, formulas and STAAD. |
| `jobs/` | Saved designs (`.stack.json`) used by the checks and as examples. |
| `refs/` | Outside results used by the checks (the Chakan STAAD output). |
| `ui*.js`, `e2e-*.js` | Browser tests. They need Playwright and write screenshots to `out/`. |

## Desktop program

`desktop/` packs this same page as an installed Windows program (offline, File > Open/Save, `.stack` files).
See `desktop/README.md` for building the installer and its 20-check test.

## Build

```
python assemble.py
```

This writes `stack-studio.html`. Never edit `stack-studio.html` by hand; change `_blk1.js` or `_blk3.js` and build.

## Checks to run after every change

```
node regression.js
node sreg2.js
node verification/verify.js
```

Expected last lines:

- `2 out-of-band, 0 drifted from baseline, 25 known gaps tracked`
- `Ankleshwar (first order) identical to validated baseline`
- `44 of 44 pass, 1 for information.`

If any of these change, find out why before releasing. The expected value in a check is never taken from the tool.

## Rules for changes

- Every value comes from a code clause and is named in the tool; nothing from memory.
- The tool is not tuned to match any report. If it differs from a report, the difference is recorded, not hidden.
- One version number per release (`ENGINE_VERSION` in `_blk1.js`) with one line in the change list beside it.

## Known open items

- Chakan: the tool's wind load is 27.7 % higher than the STAAD model (strakes on the top 10 m). Needs a decision.
- Chakan: stack dead load at the base differs from STAAD (3,976 kg against 5,880 kg). Not reconciled.
- Tapered, three-leg and guyed types have no outside report to compare with yet.
- The Word report has not been opened in Microsoft Word by the developer; checked in LibreOffice only.
- Some browser tests still click the removed Fabrication tab (`uiga.js`, `uitaper.js`, `uitri.js`) and need updating.
- The browser tests were moved to relative paths when this repository was made and have not all been re-run since.

See `RELEASE.md` for how to release and deploy.
