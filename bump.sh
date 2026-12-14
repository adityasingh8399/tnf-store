#!/bin/sh
# Adds a fresh ?v= stamp to CSS/JS links so browsers never use stale cached files after an update.
V=$(date +%Y%m%d%H%M)
sed -i -E "s/(styles\.css|config\.js|products\.js|app\.js|motion\.js|hero\.js|builder\.js|chat\.js|nav\.js)(\?v=[0-9]+)?\"/\1?v=$V\"/g" index.html
echo "version $V"
