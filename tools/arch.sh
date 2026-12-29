#!/usr/bin/env bash
# Build a native package from the same image Tauri supplies in its Arch kit.
set -euo pipefail
version=$(python3 -c 'import json; print(json.load(open("desktop/src-tauri/tauri.conf.json"))["version"])')
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
mkdir -p dist/arch
cp desktop/src-tauri/target/release/bundle/pacman/*.tar.gz dist/arch/image.tar.gz
cd dist/arch
cat >PKGBUILD <<'PKG'
pkgname=open-ww
pkgver=VERSIONbeta1
pkgrel=1
pkgdesc='Offline ancient language dictionaries and writing desk'
arch=('x86_64')
url='https://github.com/tech-specs/open-ww'
license=('GPL-2.0-only' 'MIT' 'CC-BY-SA-4.0' 'LicenseRef-WordNet')
depends=('webkit2gtk-4.1' 'gtk3')
options=('!strip' '!debug')
source=('image.tar.gz')
package() {
  cp -a "$srcdir/data/." "$pkgdir/"
  test -x "$pkgdir/usr/bin/open-ww"
  test -n "$(find "$pkgdir" -path '*/study/words.js' -size +1M -print -quit)"
}
PKG
sed -i "s/VERSION/$version/" PKGBUILD
printf "sha256sums=('%s')\n" "$(sha256sum image.tar.gz | cut -d' ' -f1)" >>PKGBUILD
docker run --rm -v "$PWD:/job" -w /job archlinux:base-devel bash -eu -c '
  useradd -m build
  chown -R build:build /job
  runuser -u build -- makepkg -d --noconfirm
  pacman -Qip ./*.pkg.tar.zst
  pacman -Qlp ./*.pkg.tar.zst | grep -F usr/bin/open-ww
  chmod a+r ./*.pkg.tar.zst
'
