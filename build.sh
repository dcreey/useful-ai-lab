#!/bin/sh
# Cloudflare build (build command: sh build.sh, output directory: dist).
# Copies only the site's own files into dist/, so repo files (.claude/, .github/, README, LICENSE)
# are never published. Add any new page or file the site serves to this list.
# build-pages.js then writes one page per project (dist/projects/) and dist/sitemap.xml.
set -e
rm -rf dist
mkdir dist
cp index.html terms.html principles.html low-cost.html projects.js render.js llms.txt robots.txt _headers dist/
node build-pages.js
