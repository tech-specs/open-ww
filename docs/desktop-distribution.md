# Desktop distribution

The Tauri shell uses the same generated site as the hosted application. The installer places the independent static site and dictionary in a study folder alongside a generic native document viewer. The application grants no application permissions and adds no shell, filesystem or updater plugins. Storage is local to the webview profile. File import, download and external links must be verified on each platform before recommending an installer.

| Platform | CI target | Verification needed |
| --- | --- | --- |
| Debian or Ubuntu | DEB | Clean install with WebKitGTK 4.1 and GTK 3, launch, scaling, upgrade and uninstall. |
| Fedora | RPM | Dependency resolution, desktop integration and removal. Test immutable editions separately. |
| Arch | pkg.tar.zst and a separate build kit | Verify installation and removal on a clean Arch host. There is no AUR publication. |
| Windows | MSI and NSIS EXE | Verify WebView2 bootstrapper and offline behavior. Sign both and test ordinary-user installs. |
| macOS | DMG for CI host architecture | Test the disk image, signing, notarization, Gatekeeper, keyboard access and VoiceOver before release. |

[Build commands](../desktop/README.md) · [PR checks](../.github/workflows/desktop-ci.yml) · [Draft release workflow](../.github/workflows/desktop-release.yml)

The current manual candidate workflow calls the same read-only CI build and test path. It never creates a tag or publishes a release. Runners check the lockfile after building. The [staging tool](../tools/stage.py) accepts specific files and fails if a bundle is missing or duplicated. The draft includes SHA-256 checksums. Checksums alone cannot verify publisher identity. Review artifacts, dependency notices, corresponding source, signatures and OS tests before publication. Never instruct learners to bypass operating-system warnings.


## Beta 1 exception

The historical main-branch workflow watched the beta 1 release note. It built from the merge commit, ran the portable, packaging and startup checks, attached the source and license inventory, downloaded the draft assets for checksum comparison and published the 0.2 GitHub prerelease. An existing tag or release must be reviewed before retrying. The historical automatic beta workflow is retired; future builds produce review-only candidate artifacts. Beta 1 uses numeric 0.2.0 installer metadata and an explicit beta label inside the app. Subsequent installers must advance the numeric version for upgrades. Candidate manifests identify the source commit, platform assets and SHA-256 checksums; signatures are explicitly unverified.

Native smoke checks cover Debian and NSIS install, launch and removal, a mounted DMG and process startup, RPM file listing and Arch package inspection. These do not cover MSI installation, macOS download quarantine, a clean Fedora or Arch desktop, or upgrades. The first general release still requires publisher signing review.

## Distribution boundary

The standalone study site, including its scripts and styling, remains under the existing GPL-2.0-only terms. The new generic viewer in `desktop/src-tauri/src/reader.rs` is provided under [MIT](../desktop/src-tauri/LICENSE-MIT). It loads static documents from the installed study directory. The program does not link the study code, import a JavaScript bridge, expose native commands or require an application server. The web edition can run on its own. Only a blank document is compiled into the native executable. The native dependency inventory includes Apache-2.0 crates such as tao and dpi. The installer supplies the respective license texts for the viewer, web app and dictionary. Rust dependency notices and corresponding source accompany the release separately. This separation does not change the terms of prior code.
