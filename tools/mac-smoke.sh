#!/usr/bin/env bash
set -euo pipefail
dmg=(desktop/src-tauri/target/release/bundle/dmg/*.dmg)
hdiutil verify "${dmg[0]}"
mount="$RUNNER_TEMP/ww_image"
# The project DMG presents our bundled GPL notice before mounting.
hdiutil attach "${dmg[0]}" -readonly -nobrowse -mountpoint "$mount" <<< "Y"
trap 'hdiutil detach "$mount"' EXIT
ditto "$mount/Open Words Workbench.app" "$RUNNER_TEMP/test.app"
binary="$RUNNER_TEMP/test.app/Contents/MacOS/open-ww"
test -x "$binary"
for name in index.html app.css engine.js languages.js english-data.js support.js references.js app.js learning.js words.js; do
  cmp "site/$name" "$RUNNER_TEMP/test.app/Contents/Resources/study/$name"
done
file "$binary"
"$binary" &
pid=$!
sleep 6
kill -0 "$pid"
kill "$pid"
