"""Copy only expected final bundles from a clean CI runner."""
from pathlib import Path
from shutil import copyfile
import sys
from zipfile import ZipFile, ZIP_DEFLATED

root = Path("desktop/src-tauri/target/release/bundle")
out = Path("release-assets")
out.mkdir(exist_ok=False)
platform = sys.argv[1]

def one(pattern):
    matches = list(root.glob(pattern))
    if len(matches) != 1 or not matches[0].is_file() or matches[0].is_symlink() or not matches[0].stat().st_size:
        raise ValueError(f"Expected one nonempty installer file matching {pattern}")
    return matches[0]

targets = {"Linux": ["deb/*.deb", "rpm/*.rpm"], "Windows": ["msi/*.msi", "nsis/*.exe"],
           "macOS": ["dmg/*.dmg"]}
for pattern in targets[platform]:
    asset = one(pattern)
    names = {".deb":"Open-WW-Linux-amd64.deb", ".rpm":"Open-WW-Linux-x86_64.rpm",
             ".msi":"Open-WW-Windows-x64.msi", ".exe":"Open-WW-Windows-x64.exe", ".dmg":"Open-WW-macOS-arm64.dmg"}
    copyfile(asset, out / names[asset.suffix])
if platform == "Linux":
    with ZipFile(out / "Open-WW-Arch-build-kit.zip", "w", ZIP_DEFLATED) as kit:
        for pattern in ["pacman/PKGBUILD", "pacman/.SRCINFO", "pacman/*.tar.gz"]:
            asset = one(pattern)
            kit.write(asset, asset.name)
    copyfile("dist/Open-WW.html", out / "Open-WW.html")
    copyfile("dist/LICENSES.txt", out / "LICENSE.txt")
