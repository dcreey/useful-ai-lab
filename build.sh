#!/bin/sh
# Cloudflare build (build command: sh build.sh, output directory: dist).
# Copies only the site's own files into dist/, so repo files (.claude/, .github/, README, LICENSE)
# are never published. Add any new page or file the site serves to this list.
# build-pages.js then writes every page in every language and dist/sitemap.xml.
set -e
rm -rf dist
mkdir dist
mkdir dist/.well-known
cp .well-known/security.txt dist/.well-known/
cp index.html terms.html principles.html low-cost.html projects.js render.js llms.txt robots.txt _headers dist/
# Link-preview images (made by make-previews.js, kept in the repo); not the manifest.
mkdir dist/previews
for d in previews/*/; do mkdir -p "dist/$d"; cp "$d"*.png "dist/$d"; done
node build-pages.js
