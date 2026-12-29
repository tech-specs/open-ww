"""Create source and license companions on a clean Linux build machine."""
import json
import lexica
import english
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("release-assets")
manifest = "desktop/src-tauri/Cargo.toml"
data = json.loads(subprocess.check_output(["cargo", "metadata", "--locked", "--format-version", "1",
                                           "--manifest-path", manifest]))
licenses = set()
notices = ["Open WW 0.3 preview", lexica.notice, "Complete application and dataset licenses (including WordNet 3.0):", Path("dist/LICENSES.txt").read_text(encoding="utf8"), "Study site: GPL-2.0-only. Standalone viewer: MIT. See LICENSE.txt.",
           "Whitaker data permission follows.", (Path("dist/source/README.md").read_text().split("Licensing\n=========")[-1]),
           "Locked Rust graph, including target-specific and build dependencies.",
           "Each crate retains its own terms. License texts and source are in Rust-sources.zip."]
# Some crate tarballs use Unix epoch time. Clamp ZIP dates without altering bytes.
with ZipFile(out / "Rust-sources.zip", "w", ZIP_DEFLATED, compresslevel=4, strict_timestamps=False) as archive:
    for pkg in sorted(data["packages"], key=lambda p: (p["name"],p["version"])):
        if not pkg["source"]:
            continue
        if not pkg["source"].startswith("registry+"):
            raise ValueError("Unexpected source")
        label = pkg["name"]+"-"+pkg["version"]
        folder = Path(pkg["manifest_path"]).parent
        if not pkg["license"] and not pkg["license_file"]:
            raise ValueError(f"Missing license for {label}")
        licenses.add(pkg["license"] or "See license file")
        notices.append(label+" | "+(pkg["license"] or "See license file")+" | https://crates.io/crates/"+pkg["name"]+"/"+pkg["version"])
        for item in folder.rglob("*"):
            if item.is_file() and not item.is_symlink() and item.name != ".cargo-ok":
                archive.write(item, Path(label) / item.relative_to(folder))
(out / "NOTICES.txt").write_text("\n".join(notices)+"\n", encoding="utf8")
with ZipFile(out / "Open-WW-source.zip","w",ZIP_DEFLATED,strict_timestamps=False) as archive:
    for name in subprocess.check_output(["git","ls-files","-z"]).decode().split("\0"):
        if name:
            archive.write(name)
    for name in [english.archive_name, "DICTLINE.GEN", "INFLECTS.LAT", "README.md", *json.loads(Path("tools/lexica.json").read_text())]:
        archive.write(Path("dist/source") / name)
    archive.write(out / "NOTICES.txt","NOTICES.txt")

print("License inventory",sorted(licenses))

# Dependency inventory is intentionally not a signed SBOM. It records the
# locked graph and licenses for subsequent security review.
inventory = {"schema": 1, "scope": "cargo metadata", "packages": [
    {k: pkg.get(k) for k in ("name", "version", "license", "source")}
    for pkg in sorted(data["packages"], key=lambda p:(p["name"],p["version"]))
]}
(out / "dependency-inventory.json").write_text(json.dumps(inventory, indent=2)+"\n", encoding="utf8")
