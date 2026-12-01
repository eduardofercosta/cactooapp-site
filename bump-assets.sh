#!/bin/zsh
# Põe uma versão (hash do conteúdo) nos links do style.css e do app.js,
# para os browsers irem buscar a versão nova depois de cada alteração.
# Corre antes de cada commit: ./bump-assets.sh
set -euo pipefail
cd "${0:A:h}"
art=$(cat img/cactus/*.png img/shots/*.png img/og-cactoo.png | md5 -q | cut -c1-8)
sed -i '' -E "s#const ART_V = '[a-z0-9]+';#const ART_V = '$art';#" app.js
css=$(md5 -q style.css | cut -c1-8)
js=$(md5 -q app.js | cut -c1-8)
for f in *.html; do
  sed -i '' -E "s#(href=\"/?style\.css)(\?v=[a-f0-9]+)?\"#\1?v=$css\"#g; s#(src=\"/?app\.js)(\?v=[a-f0-9]+)?\"#\1?v=$js\"#g" "$f"
  sed -i '' -E "s#((src|href|content)=\"(https://cactooapp\.com)?/?img/(cactus|shots)/[a-z0-9-]+\.png)(\?v=[a-f0-9]+)?\"#\1?v=$art\"#g; s#(https://cactooapp\.com/img/og-cactoo\.png)(\?v=[a-f0-9]+)?#\1?v=$art#g" "$f"
done
echo "style.css?v=$css app.js?v=$js imagens?v=$art"
