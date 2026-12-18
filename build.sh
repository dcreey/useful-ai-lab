#!/bin/sh
# Cloudflare Pages build (build command: sh build.sh, output directory: dist).
# Copies only the site's own files into dist/, so repo files (.claude/, .github/, README, LICENSE)
# are never published. Add any new page or file the site serves to this list.
set -e
rm -rf dist
mkdir dist
cp index.html terms.html principles.html low-cost.html projects.js llms.txt robots.txt sitemap.xml _headers dist/
