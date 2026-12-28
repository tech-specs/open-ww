#!/usr/bin/env bash
# Only for the reviewed beta on main. No deletion or replacement of existing releases.
set -euo pipefail
tag=v0.2.0-beta.1
test "$GITHUB_REF" = refs/heads/main
test "$GITHUB_REPOSITORY" = tech-specs/open-ww
test "$(gh api "repos/$GH_REPO/commits/main" --jq .sha)" = "$GITHUB_SHA"
cd release-assets
for spec in Open-WW.html Open-WW-source.zip Rust-sources.zip NOTICES.txt LICENSE.txt Open-WW-Arch-build-kit.zip Open-WW-web.zip '*.deb' '*.rpm' '*.pkg.tar.zst' '*.msi' '*.exe' '*.dmg'; do
  mapfile -t found < <(find . -maxdepth 1 -type f -size +0c -name "$spec")
  test "${#found[@]}" = 1 || { echo "Missing or duplicate $spec"; exit 1; }
done
test "$(find . -mindepth 1 | wc -l)" = 13
while read -r name; do
  test -s "$name" || { echo "Broken download link for $name"; exit 1; }
done < <(grep -oE 'releases/download/v0.2.0-beta.1/[^"]+' ../site/download.html | cut -d/ -f4)
sha256sum -- * >SHA256SUMS.txt
if gh release view "$tag" >/dev/null 2>&1; then
  echo "Release already exists. Review manually." >&2
  exit 1
fi
# Create atomically. The API refuses an existing tag instead of retargeting it.
gh api --method POST "repos/$GH_REPO/git/refs" -f ref="refs/tags/$tag" -f sha="$GITHUB_SHA" --silent
test "$(gh api "repos/$GH_REPO/git/ref/tags/$tag" --jq .object.sha)" = "$GITHUB_SHA"
gh release create "$tag" ./* --verify-tag --title "Open WW 0.2.0 beta 1" \
  --draft --prerelease --notes-file ../releases/0.2.0-beta.1.md
checkdir=$(mktemp -d)
gh release download "$tag" --dir "$checkdir"
(cd "$checkdir" && sha256sum --check "$GITHUB_WORKSPACE/release-assets/SHA256SUMS.txt")
cmp SHA256SUMS.txt "$checkdir/SHA256SUMS.txt"
test "$(gh api "repos/$GH_REPO/git/ref/tags/$tag" --jq .object.sha)" = "$GITHUB_SHA"
test "$(gh api "repos/$GH_REPO/commits/main" --jq .sha)" = "$GITHUB_SHA"
gh release edit "$tag" --draft=false --prerelease
test "$(gh release view "$tag" --json isDraft --jq .isDraft)" = false
test "$(gh api "repos/$GH_REPO/commits/$tag" --jq .sha)" = "$GITHUB_SHA"
gh release view "$tag" --json url,assets --jq '.url, (.assets[].name)'
