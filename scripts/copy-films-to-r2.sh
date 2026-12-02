#!/usr/bin/env bash
# Run from the test repository root with authenticated Wrangler.
# Copies only, verifies each object by SHA-256; never deletes original files.
set -euo pipefail
BUCKET=lifeafterlogic-media
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
upload() {
  local source="$1" key="$2" before after
  before="$(sha256sum "$source" | cut -d' ' -f1)"
  npx --yes wrangler@4 r2 object put "$BUCKET/$key" --remote --file "$source" --content-type video/mp4 --cache-control 'public, max-age=86400'
  npx --yes wrangler@4 r2 object get "$BUCKET/$key" --remote --file "$TMP/check.mp4"
  after="$(sha256sum "$TMP/check.mp4" | cut -d' ' -f1)"
  test "$before" = "$after"
  rm "$TMP/check.mp4"
  printf 'Verified %s\n' "$key"
}
for name in highstreet underground sidetrack highercar upresunderground; do
  for kind in web mobile; do
    if [[ "$kind" == web ]]; then
      path="motion/$name-web.mp4"
      key="experiments/$name-web.mp4"
    else
      path="motion/phone/$name-mobile.mp4"
      key="experiments/phone/$name-mobile.mp4"
    fi
    curl --fail --location --retry 3 --output "$TMP/input.mp4" "https://media.tyronemoreno.com/$path"
    upload "$TMP/input.mp4" "$key"
  done
done
for name in mismemories-hero mismemories-sidetrack-01 mismemories-sidetrack-02 mismemories-regional matter-of-perspective; do
  upload "media/mobile-v1/$name.mp4" "experiments/phone/$name.mp4"
done
echo 'All 15 copies verified; original R2 objects remain unchanged.'
