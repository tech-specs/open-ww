# Contributing

Use a feature branch and pull request. Run `python3 tools/build.py`, `node --test tests/*.test.mjs` and the browser checks in [project status](docs/project-status.md). Do not commit generated dictionaries or credentials.

Changes to linguistic data must record edition, checksum, license, source identifiers, transformation, language variety and review status. Keep literal search separate from semantic links. Never describe an uncertain candidate as an authoritative translation. Add exact regression examples and independent evaluation where possible.

CI creates review artifacts, never a public release. Before approving release, inspect checksums, dataset obligations, accessibility, independently reviewed linguistic accuracy and secure installation and upgrade behavior. See [security](SECURITY.md).
