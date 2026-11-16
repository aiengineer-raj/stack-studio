# How to release Stack Studio

Do these in order. Stop if a step does not give the expected result.

## 1. Finish the change

1. Change `_blk1.js` (engine) or `_blk3.js` (screen).
2. Raise `ENGINE_VERSION` in `_blk1.js` and add one line to the change list just below it.
3. Add the same line to `CHANGELOG.md`.

## 2. Build and check

```
python assemble.py
node regression.js
node sreg2.js
node verification/verify.js
```

All three checks must end with the lines given in `README.md`.
Open `stack-studio.html` in a browser and try the thing you changed.

## 3. Save the version

```
git add -A
git commit -m "Stack Studio X.Y.Z: what changed"
git tag vX.Y.Z
git push
git push --tags
```

## 4. Deploy (office computer, Command Prompt)

The Firebase folder is `Y:\stack studio firebase`. The tool goes in its `preview` folder as `stack-studio.html`.

```
copy /Y "Y:\stack studio firebase\preview\stack-studio.html" "Y:\stack studio firebase\stack-studio-backup.html"
copy /Y "PATH-TO-NEW\stack-studio.html" "Y:\stack studio firebase\preview\stack-studio.html"
cd /d "Y:\stack studio firebase"
"C:\Users\Dell\AppData\Roaming\npm\firebase.cmd" deploy --only hosting:veplworks
```

Wait for `Deploy complete!`.

## 5. Confirm it is live

1. Open the site and press Ctrl+Shift+R (the browser keeps the old copy otherwise).
2. Press F12, open Console, type `Engine.ENGINE_VERSION`. It must show the new version.

## Going back to an older version

Every release has a tag. To get the tool as it was at, say, 4.9.0:

```
git show v4.9.0:stack-studio.html > stack-studio-4.9.0.html
```

(Tags before 4.11.0 hold the engine and screen files only; build them with `assemble.py` and the page shell.)
Then deploy that file with step 4.
