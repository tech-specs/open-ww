# Open Words Workbench desktop

A responsive desktop shell for the multilingual composition prototype. The UI is static HTML/CSS/JavaScript; Tauri provides a local desktop window and platform packaging. It does not launch an external browser. Linux uses the system WebKitGTK 4.1 runtime; Windows uses WebView2. The shell grants no filesystem, shell, or network plugin permissions.

## Development

Prerequisites: Rust 1.97 or later and platform Tauri prerequisites. On Linux install the WebKitGTK 4.1 development libraries and GTK 3 development files; on Windows install the MSVC C++ Build Tools and WebView2 runtime.

From this directory:

```sh
cargo install tauri-cli --version 2.13.1 --locked
cargo tauri dev
```

Tauri serves the static UI through its built-in development server. Production bundles embed the same static UI directory directly.

## Build targets

```sh
cargo tauri build --bundles deb,rpm,pacman
# On Windows:
cargo tauri build --bundles msi,nsis
```

Artifacts are placed under `src-tauri/target/release/bundle/`. The Arch target is Tauri's generated `PKGBUILD`/`.SRCINFO` archive for AUR review and distribution; it does not publish to the AUR.

## Scope and language data

This is an interaction prototype, not a morphology engine. The language picker and vocabulary are explicitly illustrative; no generated form is represented as a verified declension, translation, or grammatical analysis. User-added tokens stay in the current process only. Learner display preferences and review timing are stored only in the local WebView profile; typed review answers are not saved. Practice uses illustrative sample glosses, not verified instruction. Persistent project storage, structured source citations, licensed corpus ingestion, deterministic morphology, accessibility conformance review, and language-specific editor modules remain future work. See [`../docs/learning-and-accessibility.md`](../docs/learning-and-accessibility.md) for evidence, privacy, and validation limits.
