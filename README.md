# Open WW

An open-source, local-first prototype for Latin lookup and source-grounded study of historical languages, inspired by William Whitaker’s Words.

## Current contents

- `site/index.html` — Latin/English lookup interface with a small, illustrative data set.
- `site/composer-prototype.html` — interactive sentence/paragraph composition concept with token reordering, custom tokens, and an evidence inspector.
- `docs/product-and-engineering-plan.md` — product intent, expert-team prompt, delivery stages, and acceptance gates.
- `docs/multilingual-composition-workbench.md` — language-pack design, deterministic linguistic contract, multilingual source/licensing review, citations, and diachronic learning model.
- `docs/data-provenance.md` — source lineage and requirements for future corpus integration.
- `docs/project-status.md` — implemented scope and unresolved work.
- `docs/learning-and-accessibility.md` — learner-controlled interface preferences, sample recall practice, evidence, privacy, and accessibility gates.
- `desktop/` — responsive Tauri desktop companion with an interactive sentence/paragraph builder.
- `docs/desktop-distribution.md` — Linux/Windows packaging plan, release controls, and platform-validation gates.

## Run the prototypes

Open either HTML file in a current browser. No build step, external library, or account is required. The demos use only the sample records bundled in their source. The composition page includes an optional study panel and learner-controlled display settings; sample recall is illustrative, not instruction or assessment.

## Desktop companion

The Tauri desktop prototype has its own window and shares the same static interaction model. It builds Debian `.deb`, RPM `.rpm`, Arch `pacman` metadata, and Windows MSI/NSIS packages in GitHub Actions. Linux uses the system WebKitGTK 4.1 runtime; Windows uses WebView2. See [`desktop/README.md`](desktop/README.md) for developer setup and [`docs/desktop-distribution.md`](docs/desktop-distribution.md) for release constraints. Native packages are not yet built or signed.

## Scope and data

This is not yet a complete Whitaker replacement. It does not contain the full Whitaker lexicon or morphology engine, and the composition demo does not validate syntax or generate inflections. The sample records are illustrative, not authoritative dictionary data. No external corpus is bundled.

Every future code, lexicon, corpus, grammar, and annotation source needs its own provenance and license review. This repository’s software license does not change third-party data terms. The existing `LICENSE` is GPL-2.0; keep it intact.
