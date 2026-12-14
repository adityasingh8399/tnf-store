#!/bin/sh
# Run after every change: phone-size images, product pages, minified CSS, and fresh ?v= stamps
# so browsers never use stale files.
cd "$(dirname "$0")"
python tools/make-small.py
V=$(date +%Y%m%d%H%M)
sed -i -E "s/(styles\.min\.css|config\.js|products\.js|app\.js|motion\.js|hero\.js|builder\.js|chat\.js|nav\.js)(\?v=[0-9]+)?\"/\1?v=$V\"/g" index.html
node tools/build-pages.js
node tools/build-css.js
echo "version $V"
