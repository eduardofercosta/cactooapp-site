#!/usr/bin/env python3
"""Builds cactooapp.com in every language.

The layout lives in src/ (one template per page) and the words in i18n/<lang>.json.
English is the main language and goes at the root; the others go in /pt/, /es/, ...
The script also versions the CSS, JS and images (so browsers fetch new ones after
a change) and writes sitemap.xml. Run it before each commit:  python3 build.py
"""
import hashlib
import html
import json
import pathlib
import re
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
SITE = "https://cactooapp.com"
UPDATED = "2026-12-01"
# TestFlight public link (https://testflight.apple.com/join/XXXXXXXX). While it is set, the
# App Store badges open it and wear a "Beta" tag; leave empty to show the plain badge.
TESTFLIGHT_URL = ""
# App Store page. When set (and TESTFLIGHT_URL is empty), the App Store badges link to it.
APP_STORE_ID = "6843737029"
APP_STORE_URL = f"https://apps.apple.com/app/id{APP_STORE_ID}" if APP_STORE_ID else ""

# code, <html lang>, Open Graph locale, name in its own language
LANGS = [
    ("en", "en", "en_US", "English"),
    ("pt", "pt-PT", "pt_PT", "Português"),
    ("es", "es", "es_ES", "Español"),
    ("de", "de", "de_DE", "Deutsch"),
    ("fr", "fr", "fr_FR", "Français"),
    ("ja", "ja", "ja_JP", "日本語"),
]
MAIN = "en"
PAGES = ["index.html", "privacy.html", "terms.html"]
LEGAL = {  # page → (i18n section, header image)
    "privacy.html": ("privacy", "look-office"),
    "terms.html": ("terms", "look-classic"),
}

TOKEN = re.compile(r"\{\{\s*(json:|url:)?(@?[\w.]+)\s*\}\}")


def short_hash(paths):
    h = hashlib.md5()
    for p in sorted(paths):
        h.update(p.read_bytes())
    return h.hexdigest()[:8]


def lookup(data, dotted):
    node = data
    for part in dotted.split("."):
        if not isinstance(node, dict) or part not in node:
            raise KeyError(dotted)
        node = node[part]
    return node


def plain(value):
    """Text without tags, for JSON-LD."""
    if isinstance(value, list):
        return [plain(v) for v in value]
    text = re.sub(r"</p>\s*<p>", " ", value)
    text = re.sub(r"<[^>]+>", "", text)
    return html.unescape(text).strip()


def base_of(code):
    return "/" if code == MAIN else f"/{code}/"


def page_path(code, page):
    """Address of a page, without .html (the .htaccess serves the file behind it)."""
    return base_of(code) + ("" if page == "index.html" else page.removesuffix(".html"))


def page_url(code, page):
    return SITE + page_path(code, page)


def render(template, words, ctx):
    template = template.replace("{{@footer}}", (SRC / "_footer.html").read_text())
    template = template.replace("{{@icons}}", (SRC / "icons.svg").read_text())

    def sub(match):
        flt, name = match.group(1), match.group(2)
        value = ctx[name] if name.startswith("@") else lookup(words, name)
        if flt == "json:":
            return json.dumps(plain(value), ensure_ascii=False)
        if flt == "url:":
            return urllib.parse.quote(value)
        if not isinstance(value, str):
            raise TypeError(f"{name} is not text")
        return value

    # Values may hold tokens themselves (links inside the legal texts).
    for _ in range(4):
        template, n = TOKEN.subn(sub, template)
        if n == 0:
            break
    return template


def lang_menu(code, page, words):
    name = next(n for c, _, _, n in LANGS if c == code)
    items = "\n".join(
        f'          <li><a href="{page_path(c, page)}" hreflang="{hl}" lang="{hl}" data-lang="{c}"'
        + (' aria-current="true"' if c == code else "")
        + f">{n}</a></li>"
        for c, hl, _, n in LANGS
    )
    return (
        '<details class="lang">\n'
        f'          <summary aria-label="{words["nav"]["language"]}: {name}"><svg aria-hidden="true"><use href="#i-globe"/></svg><span>{code.upper()}</span></summary>\n'
        f'          <ul class="lang-menu">\n{items}\n          </ul>\n'
        "        </details>"
    )


def main():
    words_by_lang = {c: json.loads((ROOT / "i18n" / f"{c}.json").read_text()) for c, *_ in LANGS}

    # Versions: images first, then app.js gets the image version, then CSS and JS.
    images = list((ROOT / "img" / "cactus").glob("*.png")) + list((ROOT / "img" / "shots").glob("*.png")) + list((ROOT / "img" / "og").glob("*.png"))
    art = short_hash(images)
    app_js = ROOT / "app.js"
    app_js.write_text(re.sub(r"const ART_V = '[a-z0-9]+';", f"const ART_V = '{art}';", app_js.read_text()))
    versions = {"@v.art": art, "@v.css": short_hash([ROOT / "style.css"]), "@v.js": short_hash([app_js])}

    def badge_width(code):
        svg = (ROOT / "img" / "badges" / f"app-store-{code}.svg").read_text()
        w = float(re.search(r'viewBox="0 0 ([\d.]+) 40"', svg).group(1))
        return str(round(w * 1.2))

    def context(code, page):
        hl, og_locale = next((h, o) for c, h, o, _ in LANGS if c == code)
        words = words_by_lang[code]
        alternates = "\n".join(
            f'  <link rel="alternate" hreflang="{h if c != "pt" else "pt"}" href="{page_url(c, page)}">' for c, h, _, _ in LANGS
        ) + f'\n  <link rel="alternate" hreflang="x-default" href="{page_url(MAIN, page)}">'
        ctx = {
            **versions,
            "@lang": code,
            "@htmllang": hl,
            "@oglocale": og_locale,
            "@ogalts": "\n".join(f'  <meta property="og:locale:alternate" content="{o}">' for c, _, o, _ in LANGS if c != code),
            "@base": base_of(code),
            "@url": page_url(code, page),
            "@og": f"{SITE}/img/og/{code}.png?v={art}",
            "@as_w": badge_width(code),
            "@as_open": (f'<a class="store-badge store-badge--beta" href="{TESTFLIGHT_URL}" target="_blank" rel="noopener" aria-label="{html.escape(plain(words["stores"]["beta"]))}">'
                         if TESTFLIGHT_URL else
                         f'<a class="store-badge store-badge--live" href="{APP_STORE_URL}" target="_blank" rel="noopener" aria-label="{html.escape(plain(words["stores"]["as"]))}">'
                         if APP_STORE_URL else f'<span class="store-badge" role="img" aria-label="{html.escape(plain(words["stores"]["as"]))}">'),
            "@as_close": ('<span class="soon" aria-hidden="true" translate="no">Beta</span></a>' if TESTFLIGHT_URL
                          else "</a>" if APP_STORE_URL else "</span>"),
            "@as_url": TESTFLIGHT_URL or APP_STORE_URL or "#app-store",
            "@as_id": APP_STORE_ID,
            "@alternates": alternates,
            "@langmenu": lang_menu(code, page, words),
            "@langlist": "".join(
                f'<li><a href="{page_path(c, page)}" hreflang="{h}" lang="{h}" data-lang="{c}">{n}</a></li>'
                for c, h, _, n in LANGS
            ),
            "@topid": "top" if page == "index.html" else "text",
            "@redirect": "",
            "@i18n": '<script id="i18n" type="application/json">'
            + json.dumps(words["js"], ensure_ascii=False).replace("</", "<\\/")
            + "</script>",
            "@cur.privacy": ' aria-current="page"' if page == "privacy.html" else "",
            "@cur.terms": ' aria-current="page"' if page == "terms.html" else "",
        }
        if code == MAIN and page == "index.html":
            # First visit at the root: send people to their own language, once.
            others = ",".join(f"'{c}'" for c, *_ in LANGS if c != MAIN)
            ctx["@redirect"] = (
                "<script>(() => { try { if (localStorage.getItem('lang') || /bot|crawl|spider|preview/i.test(navigator.userAgent)) return;"
                " const l = (navigator.languages && navigator.languages[0] || navigator.language || '').slice(0, 2).toLowerCase();"
                f" if ([{others}].includes(l)) location.replace('/' + l + '/' + location.hash); }} catch (_) {{}} }})();</script>"
            )
        if page in LEGAL:
            section, img = LEGAL[page]
            doc = words[section]
            ctx["@doc.title"] = doc["title"]
            ctx["@doc.desc"] = doc["desc"]
            ctx["@doc.img"] = img
            ctx["@doc.img_alt"] = doc["img_alt"]
            ctx["@doc.summary"] = "\n".join(f"      <li>{li}</li>" for li in doc["summary"])
            ctx["@doc.body"] = doc["body"]
            note = words["legal"].get("translation_note", "")
            ctx["@doc.note"] = f'    <p class="tr-note">{note}</p>' if note else ""
        return ctx

    written = []
    for code, *_ in LANGS:
        out_dir = ROOT if code == MAIN else ROOT / code
        out_dir.mkdir(exist_ok=True)
        for page in PAGES:
            template = (SRC / ("index.html" if page == "index.html" else "legal.html")).read_text()
            out = out_dir / page
            out.write_text(render(template, words_by_lang[code], context(code, page)))
            written.append(out.relative_to(ROOT))
    # One error page, in English.
    (ROOT / "404.html").write_text(render((SRC / "404.html").read_text(), words_by_lang[MAIN], context(MAIN, "index.html")))
    written.append("404.html")

    # Sitemap with every language version of each page.
    priority = {"index.html": "1.0", "privacy.html": "0.4", "terms.html": "0.3"}
    urls = []
    for page in PAGES:
        for code, *_ in LANGS:
            links = "\n".join(
                f'    <xhtml:link rel="alternate" hreflang="{h if c != "pt" else "pt"}" href="{page_url(c, page)}"/>' for c, h, _, _ in LANGS
            ) + f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{page_url(MAIN, page)}"/>'
            image = f"\n    <image:image><image:loc>{SITE}/img/og/{code}.png</image:loc></image:image>" if page == "index.html" else ""
            urls.append(
                f"  <url>\n    <loc>{page_url(code, page)}</loc>\n    <lastmod>{UPDATED}</lastmod>\n"
                f"    <priority>{priority[page]}</priority>\n{links}{image}\n  </url>"
            )
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" '
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "\n".join(urls) + "\n</urlset>\n"
    )

    left = [str(p) for p in written if "{{" in (ROOT / p).read_text()]
    if left:
        raise SystemExit(f"Unfilled tokens in: {left}")
    print(f"{len(written)} pages · style.css?v={versions['@v.css']} app.js?v={versions['@v.js']} images?v={art}")


def render_og_images(port=8765):
    """Social images (img/og/<lang>.png, 1200×630) from src/og.html, with headless Chrome.
    Needs the site served locally:  python3 -m http.server 8765  (then: python3 build.py --og)"""
    import subprocess
    import tempfile
    import time

    chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    tmp = ROOT / "_og"
    tmp.mkdir(exist_ok=True)
    (ROOT / "img" / "og").mkdir(exist_ok=True)
    try:
        for code, hl, *_ in LANGS:
            words = json.loads((ROOT / "i18n" / f"{code}.json").read_text())
            page = render((SRC / "og.html").read_text(), words, {"@lang": code, "@htmllang": hl})
            (tmp / f"{code}.html").write_text(page)
            out = ROOT / "img" / "og" / f"{code}.png"
            out.unlink(missing_ok=True)
            with tempfile.TemporaryDirectory() as profile:
                # Chrome sometimes stays open after the screenshot: wait for the file, then close it.
                proc = subprocess.Popen(
                    [chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={profile}",
                     "--window-size=1200,630", "--virtual-time-budget=3000", f"--screenshot={out}",
                     f"http://localhost:{port}/_og/{code}.html"],
                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                )
                for _ in range(300):
                    if out.exists() and out.stat().st_size > 0 and proc.poll() is None:
                        time.sleep(0.5)
                        break
                    if proc.poll() is not None:
                        break
                    time.sleep(0.1)
                proc.terminate()
                proc.wait(timeout=10)
            print(f"img/og/{code}.png")
    finally:
        for f in tmp.glob("*.html"):
            f.unlink()
        tmp.rmdir()


if __name__ == "__main__":
    import sys

    if "--og" in sys.argv:
        render_og_images()
    main()
