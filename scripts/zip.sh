#!/bin/sh
# Builds the Chrome Web Store upload: dist/pixly-save-image-as-<version>.zip
# The manifest "key" (it pins the dev/unpacked ID) is stripped: the store
# refuses uploads that contain it and assigns the item its own ID.
set -e
cd "$(dirname "$0")/.."
VER=$(node -p "require('./manifest.json').version")
rm -rf dist/build
mkdir -p dist/build
cp -R src icons _locales dist/build/
node -e "const m = require('./manifest.json'); delete m.key; require('fs').writeFileSync('dist/build/manifest.json', JSON.stringify(m, null, 2) + '\n')"
rm -f "dist/pixly-save-image-as-$VER.zip"
(cd dist/build && zip -qr "../pixly-save-image-as-$VER.zip" . -x '.*')
echo "dist/pixly-save-image-as-$VER.zip"
