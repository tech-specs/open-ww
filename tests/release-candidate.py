"""Test candidate assembly in an isolated fake artifact directory; no network."""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
class CandidateTests(unittest.TestCase):
    def test_candidate_and_missing_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            subprocess.run(["git","init","-q",str(p)],check=True)
            subprocess.run(["git","-C",str(p),"-c","user.name=Test","-c","user.email=test@example.invalid","commit","--allow-empty","-qm","fixture"],check=True)
            (p/"desktop/src-tauri").mkdir(parents=True)
            for name in ["Cargo.toml","tauri.conf.json"]:
                shutil.copyfile(ROOT/"desktop/src-tauri"/name,p/"desktop/src-tauri"/name)
            version=json.loads((p/"desktop/src-tauri/tauri.conf.json").read_text())["version"]
            assets=p/"release-assets";assets.mkdir()
            names=["Open-WW.html","Open-WW-source.zip","Rust-sources.zip","NOTICES.txt","LICENSE.txt",
                   "Open-WW-Arch-build-kit.zip","Open-WW-web.zip","Open-WW-Linux-amd64.deb","Open-WW-Linux-x86_64.rpm",
                   "Open-WW-Windows-x64.msi","Open-WW-Windows-x64.exe","Open-WW-macOS-arm64.dmg",
                   "open-ww-"+version+"beta1-1-x86_64.pkg.tar.zst","dependency-inventory.json"]
            for name in names: (assets/name).write_text("fixture")
            cmd=["python3",str(ROOT/"tools/release_candidate.py")]
            subprocess.run(cmd,cwd=p,check=True)
            self.assertEqual(json.loads((assets/"release-candidate.json").read_text())["status"],"review-only")
            (assets/"release-candidate.json").unlink();(assets/"SHA256SUMS.txt").unlink()
            (assets/names[0]).unlink()
            self.assertNotEqual(subprocess.run(cmd,cwd=p,capture_output=True).returncode,0)

if __name__=="__main__": unittest.main()
