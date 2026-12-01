#!/bin/zsh
# Põe uma versão (hash do conteúdo) nos links do style.css e do app.js,
# para os browsers irem buscar a versão nova depois de cada alteração.
# Corre antes de cada commit: ./bump-assets.sh
set -euo pipefail
cd "${0:A:h}"
css=$(md5 -q style.css | cut -c1-8)
js=$(md5 -q app.js | cut -c1-8)
for f in *.html; do
  sed -i '' -E "s#(href=\"/?style\.css)(\?v=[a-f0-9]+)?\"#\1?v=$css\"#g; s#(src=\"/?app\.js)(\?v=[a-f0-9]+)?\"#\1?v=$js\"#g" "$f"
done
echo "style.css?v=$css app.js?v=$js"
