# cactooapp.com

Site da app Cactoo: página de divulgação, política de privacidade e termos de utilização.
HTML e CSS estáticos, sem build: a raiz do repositório é a raiz do site.

- `index.html`, `privacidade.html`, `termos.html`
- `style.css`, `app.js`
- `img/cactus/`: o cacto exportado pela própria app (`CACTO_EXPORT_SITE=1`, em Debug)
- `img/shots/`, `video/`: capturas e gravação do simulador

## SEO

- Títulos e descrições por página, `canonical`, Open Graph e Twitter com `img/og-cactoo.png` (1200×630).
- Dados estruturados (JSON-LD): `WebSite`, `Person`, `MobileApplication` com preços e `FAQPage`
  na página inicial; `BreadcrumbList` nas páginas legais.
- `robots.txt`, `sitemap.xml` (atualizar `lastmod` quando o conteúdo mudar), `site.webmanifest`.
- `404.html` e `.htaccess` (página de erro, compressão, cache e cabeçalhos de segurança).
- Quando a app sair: pôr o link da App Store nos botões `#app-store` e acrescentar
  `<meta name="apple-itunes-app" content="app-id=…">` no `<head>` da página inicial.

## Cache

O `.htaccess` guarda o CSS e o JS uma semana no browser. Por isso, depois de mudar `style.css` ou
`app.js`, corre `./bump-assets.sh` antes do commit: põe uma versão nova nos links e os browsers
vão buscar os ficheiros novos.
