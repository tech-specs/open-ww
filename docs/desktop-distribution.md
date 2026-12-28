# Desktop experience and distribution plan

## Decision

The first desktop companion uses Tauri 2.13.1 with a dependency-free static front end. It reuses the project’s existing language-workbench concepts while adding a responsive desktop shell, word inspector, editable sentence tokens, sentence/paragraph composition, user-supplied words, and language switching. A native wrapper gives the app its own window; users do not need to open a separate browser. Linux still uses the system WebKitGTK 4.1 runtime, and Windows uses WebView2.

The UI applies a strict Content Security Policy and grants only `core:default`. It does not enable filesystem, shell, updater, or remote HTTP plugins. User edits are transient in this prototype. A local data layer and persistence model should be reviewed before any capabilities are added.

## Targets

| Platform | Build target | Runtime expectation | Distribution notes |
| --- | --- | --- | --- |
| Debian and Ubuntu | `.deb` | WebKitGTK 4.1, GTK 3 | Build on the oldest supported base; Debian 12 / Ubuntu 22.04 are the initial compatibility baseline candidates. |
| Fedora/RHEL-compatible | `.rpm` | WebKitGTK 4.1, GTK 3 | Verify package names and install behavior on supported Fedora releases in CI. |
| Arch Linux | Tauri `pacman` bundle (`PKGBUILD` and `.SRCINFO`) | WebKitGTK 4.1, GTK 3 | Publish the generated metadata for review; do not auto-publish to AUR. |
| Windows 10/11 x64 | `.msi` and NSIS `.exe` | WebView2 runtime | Uses the WebView2 download bootstrapper. An offline installer is a separate, much larger distribution choice. |

## Release controls

The workflow builds each OS artifact on a native runner, checks the source/configuration, uploads artifacts for inspection, and creates a GitHub draft release only for an explicit `desktop-v*` tag. Release jobs receive only `contents: write`; build jobs receive read-only permissions. Artifacts are hashed into `SHA256SUMS.txt`. No tag is created and no release is published by this change.

Windows signing requires a code-signing certificate and protected repository secrets. Until those are provisioned, Windows packages are unsigned and must be clearly marked as such; the workflow must not claim publisher verification. Linux repository signing and AUR publication are also out of scope for this prototype.

Third-party GitHub Actions should be pinned to verified full commit SHAs. The initial workflow uses GitHub-maintained actions pinned to release commits; updates should be reviewed and automated with Dependabot. Do not use `pull_request_target` to build pull-request code.

## Build validation still needed

This authoring environment does not include Rust/Cargo, Linux WebKitGTK build headers, Windows MSVC, or Windows signing credentials. Therefore, local source/configuration checks cannot prove that native packages install or launch. The first platform-runner build is a release gate: inspect all artifacts, install and launch on clean supported images, verify package dependencies and removal behavior, and resolve any runner-specific issues before creating a public release.

## Primary implementation references

- [Tauri configuration reference](https://v2.tauri.app/reference/config/) — platform bundle target names and package fields.
- [Tauri Debian distribution guide](https://v2.tauri.app/distribute/debian/) — WebKitGTK 4.1 runtime/build dependencies and baseline-build compatibility.
- [Tauri Windows distribution guide](https://v2.tauri.app/distribute/windows-installer/) — MSI/NSIS installer and WebView2 behavior.
- [Tauri 2.13 release notes](https://v2.tauri.app/blog/tauri-2.13/) — current `pacman` bundle metadata support. CI is pinned to Rust 1.97 because the resolved `cargo-platform` dependency in the first native runner build requires that compiler version.
- [GitHub Actions secure-use guidance](https://docs.github.com/en/actions/reference/security/secure-use) — full-SHA action pinning and least privilege.
