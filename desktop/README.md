# Desktop build

Build the shared site first from the repository root with `python3 tools/build.py`. Install the native build dependencies listed in the [workflow](../.github/workflows/desktop-ci.yml), Rust 1.97.0 and Tauri CLI with `cargo install tauri-cli --version 2.13.1 --locked`. Windows needs the MSVC toolchain and macOS needs Apple build tools.

From this desktop directory run the command for the host.

| Platform | Command |
| --- | --- |
| Linux | `cargo tauri build --bundles deb,rpm,pacman` |
| Windows | `cargo tauri build --bundles msi,nsis` |
| macOS | `cargo tauri build --bundles dmg` |

Build products go in `src-tauri/target/release/bundle/`. See [distribution gates](../docs/desktop-distribution.md) before offering an installer. The HTML preview works independently.
