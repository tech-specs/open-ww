"""Validate and inventory build artifacts. Never create a tag or publish."""
import hashlib
import json
from pathlib import Path
import re
import subprocess

root = Path("release-assets")
version = json.loads(Path("desktop/src-tauri/tauri.conf.json").read_text())["version"]
cargo = Path("desktop/src-tauri/Cargo.toml").read_text()
if not re.fullmatch(r"\d+\.\d+\.\d+", version) or not re.search(r'^version = "'+re.escape(version)+r'"$', cargo, re.M):
    raise ValueError("Installer and Cargo versions differ")
required = ["Open-WW.html", "Open-WW-source.zip", "Rust-sources.zip", "NOTICES.txt",
            "LICENSE.txt", "Open-WW-Arch-build-kit.zip", "Open-WW-web.zip",
            "Open-WW-Linux-amd64.deb", "Open-WW-Linux-x86_64.rpm",
            "Open-WW-Windows-x64.msi", "Open-WW-Windows-x64.exe", "Open-WW-macOS-arm64.dmg",
            "open-ww-"+version+"beta1-1-x86_64.pkg.tar.zst", "dependency-inventory.json"]
observed = {p.name for p in root.iterdir()}
if observed != set(required):
    raise ValueError(f"Missing: {set(required)-observed}; Unexpected: {observed-set(required)}")
def digest(path):
    with path.open("rb") as stream:
        h=hashlib.sha256()
        for piece in iter(lambda:stream.read(1024*1024),b""):
            h.update(piece)
        return h.hexdigest()
assets=[]
for name in sorted(required):
    path=root/name
    if not path.is_file() or path.is_symlink() or not path.stat().st_size:
        raise ValueError(f"Invalid asset {name}")
    assets.append(dict(name=name,bytes=path.stat().st_size,sha256=digest(path)))
manifest=dict(schema=1,version=version,commit=subprocess.check_output(["git","rev-parse","HEAD"],text=True).strip(),
              status="review-only",publisher_signatures="unverified",assets=assets)
path=root/"release-candidate.json"
path.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
(root/"SHA256SUMS.txt").write_text("".join(f"{x['sha256']}  {x['name']}\n" for x in assets)+f"{digest(path)}  {path.name}\n",encoding="utf8")
print(f"Validated {len(assets)} assets for {version}; no publication performed")
