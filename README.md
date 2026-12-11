# cactooapp.com

Site da app Cactoo: página de divulgação, política de privacidade e termos de utilização,
em seis línguas. HTML e CSS estáticos: a raiz do repositório é a raiz do site.

## Línguas

Inglês na raiz (língua principal) e as outras em pastas: `/pt/`, `/es/`, `/de/`, `/fr/`, `/ja/`.
Cada língua tem `index.html`, `privacy.html` e `terms.html`.

- `src/`: os modelos das páginas (o layout é um só para todas as línguas).
- `i18n/<língua>.json`: o texto de cada língua, incluindo as frases que o `app.js` usa (`js`).
- `build.py`: gera as páginas, o `sitemap.xml` e as versões (`?v=`) do CSS, do JS e das imagens.

Depois de mudar um modelo, um texto, o `style.css` ou o `app.js`, corre antes do commit:

    python3 build.py

As imagens de partilha (`img/og/<língua>.png`) são geradas com o Chrome a partir de `src/og.html`.
Com o site servido localmente (`python3 -m http.server 8765`), corre `python3 build.py --og`.

Para acrescentar uma língua: cria `i18n/<código>.json` (com as mesmas chaves que `en.json`),
os selos `img/badges/app-store-<código>.svg` e `google-play-<código>.png`, e junta-a a `LANGS`
em `build.py` e às regras do `.htaccess`.

Na primeira visita à raiz, quem tem o browser noutra língua do site é levado para essa língua.
A escolha no menu de línguas fica guardada no browser (`localStorage`), e não volta a ser redirecionado.

## SEO

- Títulos e descrições por página e língua, `canonical`, `hreflang` (com `x-default` em inglês),
  Open Graph e Twitter com a imagem de cada língua.
- Dados estruturados (JSON-LD): `WebSite`, `Person`, `MobileApplication` com preços e `FAQPage`
  na página inicial; `BreadcrumbList` nas páginas legais.
- `robots.txt`, `sitemap.xml` (gerado, com as versões de cada página noutras línguas), `site.webmanifest`.
- `404.html` e `.htaccess`: página de erro, redirecionamentos dos endereços antigos
  (`/privacidade.html` → `/pt/privacy`, `/termos.html` → `/pt/terms`) e endereços sem `.html` (`/pt/privacy` serve `pt/privacy.html`; quem pede `.html` é redirecionado), compressão, cache
  e cabeçalhos de segurança. `src/`, `i18n/` e `build.py` não são servidos.
- A app está na App Store desde 2026-12-10: `APP_STORE_ID` em `build.py` liga os botões `#app-store`,
  o botão final e o `downloadUrl` do JSON-LD, e preenche o `apple-itunes-app` (faixa do Safari no iPhone).
  Para voltar a mostrar uma beta, põe o link em `TESTFLIGHT_URL`.
