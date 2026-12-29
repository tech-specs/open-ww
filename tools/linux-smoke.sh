#!/usr/bin/env bash
set -euo pipefail
bundle=desktop/src-tauri/target/release/bundle
rpm -qp --queryformat '%{NAME} %{VERSION}\n' "$bundle"/rpm/*.rpm
rpm -qpl "$bundle"/rpm/*.rpm | grep -F /usr/bin/open-ww
deb=$(realpath "$bundle"/deb/*.deb)
pkg=$(dpkg-deb -f "$deb" Package)
sudo apt-get install -y "$deb"
test -x /usr/bin/open-ww
for name in index.html app.css engine.js languages.js english-data.js support.js references.js app.js learning.js words.js; do
  cmp "site/$name" "$(dpkg -L "$pkg" | grep -F "/study/$name")"
done
# xdotool is a CI window probe only. Do not silently rely on it at runtime.
readelf -d /usr/bin/open-ww >dist/linux-dynamic.txt
grep NEEDED dist/linux-dynamic.txt
if grep -Fq 'libxdo.so' dist/linux-dynamic.txt; then
  echo "Review X11 runtime dependencies before packaging" >&2
  exit 1
fi
xvfb-run -a dbus-run-session -- bash -eu -c '
  open-ww &
  pid=$!
  trap "kill $pid || true" EXIT
  timeout 45 xdotool search --sync --onlyvisible --pid "$pid"
  sleep 4
  kill -0 "$pid"
'
sudo apt-get remove -y "$pkg"
test ! -e /usr/bin/open-ww
