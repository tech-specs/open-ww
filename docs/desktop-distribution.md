# Desktop distribution

The Tauri shell uses the same generated site as the hosted application. It embeds its dictionary. The application grants core defaults and adds no shell, filesystem or updater plugins. Storage is local to the webview profile. File import, download and external links must be verified on each platform before recommending an installer.

| Platform | CI target | Verification needed |
| --- | --- | --- |
| Debian or Ubuntu | DEB | Clean install with WebKitGTK 4.1 and GTK 3, launch, scaling, upgrade and uninstall. |
| Fedora | RPM | Dependency resolution, desktop integration and removal. Test immutable editions separately. |
| Arch | pkg.tar.zst and a separate build kit | Verify installation and removal on a clean Arch host. There is no AUR publication. |
| Windows | MSI and NSIS EXE | Verify WebView2 bootstrapper and offline behavior. Sign both and test ordinary-user installs. |
| macOS | DMG for CI host architecture | Test the disk image, signing, notarization, Gatekeeper, keyboard access and VoiceOver before release. |

[Build commands](../desktop/README.md) · [PR checks](../.github/workflows/desktop-ci.yml) · [Draft release workflow](../.github/workflows/desktop-release.yml)

The tagged workflow is reserved for approved desktop-v tags. Runners check the lockfile after building. The [staging tool](../tools/stage.py) accepts specific files and fails if a bundle is missing or duplicated. The draft includes SHA-256 checksums. Checksums alone cannot verify publisher identity. Review artifacts, dependency notices, corresponding source, signatures and OS tests before publication. Never instruct learners to bypass operating-system warnings.


## Beta 1 exception

The main-branch package workflow watches the single beta 1 release note. It builds from the merge commit, runs the portable, packaging and startup checks, attaches the source and license inventory, downloads the draft assets for checksum comparison and publishes a GitHub prerelease. An existing tag or release must be reviewed before retrying. The independent desktop-v workflow still only creates drafts. Beta 1 uses numeric 0.2.0 installer metadata and an explicit beta label inside the app. Subsequent installers must advance the numeric version for upgrades.

Native smoke checks cover Debian and NSIS install, launch and removal, a mounted DMG and process startup, RPM file listing and Arch package inspection. These do not cover MSI installation, macOS download quarantine, a clean Fedora or Arch desktop, or upgrades. The first general release still requires publisher signing review.
