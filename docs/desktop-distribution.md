# Desktop distribution

The Tauri shell uses the same generated site as the hosted application. It embeds its dictionary. The application grants core defaults and adds no shell, filesystem or updater plugins. Storage is local to the webview profile. File import, download and external links must be verified on each platform before recommending an installer.

| Platform | CI target | Verification needed |
| --- | --- | --- |
| Debian or Ubuntu | DEB | Clean install with WebKitGTK 4.1 and GTK 3, launch, scaling, upgrade and uninstall. |
| Fedora | RPM | Dependency resolution, desktop integration and removal. Test immutable editions separately. |
| Arch | ZIP containing PKGBUILD, .SRCINFO and the local tarball | Build and inspect in a clean chroot. This is a build kit, not an installable Arch package or AUR publication. |
| Windows | MSI and NSIS EXE | Verify WebView2 bootstrapper and offline behavior. Sign both and test ordinary-user installs. |
| macOS | DMG for CI host architecture | Test the disk image, signing, notarization, Gatekeeper, keyboard access and VoiceOver before release. |

[Build commands](../desktop/README.md) · [PR checks](../.github/workflows/desktop-ci.yml) · [Draft release workflow](../.github/workflows/desktop-release.yml)

The tagged workflow is reserved for approved desktop-v tags. Runners check the lockfile after building. The [staging tool](../tools/stage.py) accepts specific files and fails if a bundle is missing or duplicated. The draft includes SHA-256 checksums. Checksums alone cannot verify publisher identity. Review artifacts, dependency notices, corresponding source, signatures and OS tests before publication. Never instruct learners to bypass operating-system warnings.
