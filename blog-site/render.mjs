// Pure render functions for the NEG blog. No Node APIs, so it can be previewed anywhere.

export const DEFAULTS = {
  site: 'https://blog.nextexperience.group',
  main: 'https://www.nextexperience.group',
};

export function prodOpts(env = {}) {
  const site = (env.BLOG_URL || DEFAULTS.site).replace(/\/+$/, '');
  const main = (env.MAIN_URL || DEFAULTS.main).replace(/\/+$/, '');
  return {
    site, main,
    asset: (p) => `/assets/${p}`,
    home: '/',
    post: (slug) => `/${slug}`,
    rss: '/rss.xml',
  };
}

const decodeEnt = (s) => String(s || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&amp;/g, '&');

// RSS 2.0 → the same raw shape the JSON endpoint uses.
export function parseRss(xml) {
  const items = String(xml || '').match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const tag = (s, name) => {
    const m = s.match(new RegExp('<' + name.replace(':', '\\:') + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + name.replace(':', '\\:') + '>', 'i'));
    if (!m) return '';
    const v = m[1].trim();
    const cd = v.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
    return cd ? cd[1] : decodeEnt(v);
  };
  const attr = (s, name, a) => { const m = s.match(new RegExp('<' + name.replace(':', '\\:') + '\\b[^>]*\\b' + a + '="([^"]+)"', 'i')); return m ? decodeEnt(m[1]) : ''; };
  return items.map((it) => {
    const link = tag(it, 'link') || tag(it, 'guid');
    const body = tag(it, 'content:encoded') || tag(it, 'description');
    let slug = tag(it, 'slug');
    if (!slug && link) { try { slug = new URL(link).pathname.split('/').filter(Boolean).pop() || ''; } catch (e) { slug = ''; } }
    const title = stripHtml(tag(it, 'title'));
    if (!slug) slug = title.toLowerCase();
    let author = tag(it, 'dc:creator') || tag(it, 'author');
    const paren = author.match(/\(([^)]+)\)/); if (paren) author = paren[1];
    const enc = /type="image/i.test(it.match(/<enclosure\b[^>]*>/i)?.[0] || '') ? attr(it, 'enclosure', 'url') : '';
    const firstImg = (body.match(/<img\b[^>]*\bsrc="([^"]+)"/i) || [])[1] || '';
    const hero = enc || attr(it, 'media:content', 'url') || attr(it, 'media:thumbnail', 'url') || '';
    const desc = tag(it, 'description');
    return {
      title, slug, body, author,
      excerpt: tag(it, 'excerpt') || clip(stripHtml(desc === body ? '' : desc) || stripHtml(body), 220),
      hero_image: hero || firstImg,
      published_at: tag(it, 'pubDate') || tag(it, 'dc:date'),
      meta_description: tag(it, 'meta_description'),
      og_title: tag(it, 'og_title'),
      og_image: tag(it, 'og_image'),
    };
  });
}

const RESERVED = new Set(['index', '404', 'rss', 'rss-xml', 'sitemap', 'robots', 'assets', 'feed']);

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const cdata = (s) => `<![CDATA[${String(s ?? '').split(']]>').join(']]]]><![CDATA[>')}]]>`;
const stripHtml = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
const fmtDate = (d) => (d ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '');

export function normalize(raw, { origin = '' } = {}) {
  let list = Array.isArray(raw) ? raw : (raw && (raw.posts || raw.data || raw.items || raw.results)) || [];
  if (!Array.isArray(list)) list = [];
  const abs = (u) => {
    if (u && typeof u === 'object') u = u.url || u.src || '';
    if (!u || typeof u !== 'string') return '';
    u = u.trim();
    if (/^https?:\/\//i.test(u)) return u;
    if (u.startsWith('//')) return 'https:' + u;
    if (u.startsWith('/') && origin) return origin.replace(/\/+$/, '') + u;
    return '';
  };
  const seen = new Set();
  return list
    .map((p) => {
      p = p || {};
      const slug = String(p.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
      const d = p.published_at ? new Date(p.published_at) : null;
      const date = d && !isNaN(d) ? d : null;
      const author = p.author && typeof p.author === 'object' ? String(p.author.name || '') : String(p.author || '');
      const body = String(p.body || '');
      const excerpt = String(p.excerpt || '').trim();
      return {
        title: String(p.title || '').trim(),
        slug, excerpt, body, author, date,
        iso: date ? date.toISOString() : '',
        hero: abs(p.hero_image),
        description: clip(String(p.meta_description || '').trim() || excerpt || stripHtml(body), 300),
        ogTitle: String(p.og_title || '').trim(),
        ogImage: abs(p.og_image),
      };
    })
    .filter((p) => {
      if (!p.title || !p.slug || RESERVED.has(p.slug) || seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    })
    .sort((a, b) => (b.date ? b.date.getTime() : 0) - (a.date ? a.date.getTime() : 0));
}

const CSS = `
:root{--bg:#0B0B0B;--bg-card:#141414;--bg-card-2:#1A1A1A;--fg:#FFFFFF;--fg-rgb:255,255,255;--silver:#C4C9CF;--silver-rgb:196,201,207;--cta:#FDD302;--accent-ink:#FDD302;--nav-bg:rgba(11,11,11,0.86);
--font-display:'berthold-baskerville-pro',Baskerville,'Libre Baskerville',Georgia,serif;--font-sans:'clother',system-ui,Helvetica,Arial,sans-serif;--ease:cubic-bezier(0.22,0.61,0.36,1)}
[data-theme="light"]{--bg:#FFFFFF;--bg-card:#F3F4F5;--bg-card-2:#E9EBED;--fg:#0B0B0B;--fg-rgb:11,11,11;--silver:#6B7178;--silver-rgb:107,113,120;--cta:#00B7AF;--accent-ink:#007F7A;--nav-bg:rgba(255,255,255,0.92)}
*{margin:0;padding:0;box-sizing:border-box}
html{background:var(--bg)}
body{background:var(--bg);color:var(--fg);font-family:var(--font-sans);-webkit-font-smoothing:antialiased;transition:background .36s var(--ease),color .36s var(--ease)}
a{color:inherit;text-decoration:none;transition:color .2s var(--ease)}
a:hover{color:var(--accent-ink)}
img{display:block;max-width:100%}
.wrap{max-width:1160px;margin:0 auto;padding:0 28px}
.eyebrow{display:inline-block;font-family:var(--font-sans);font-size:20px;font-weight:700;text-transform:uppercase;letter-spacing:.34em;color:var(--silver)}
.rule{width:48px;height:1px;background:var(--silver);margin:22px 0 28px}
.meta{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.24em;color:var(--silver)}
.btn{display:inline-block;background:var(--cta);color:#0B0B0B;padding:16px 32px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.24em;transition:transform .2s var(--ease),box-shadow .2s var(--ease)}
.btn:hover{color:#0B0B0B;transform:translateY(-3px);box-shadow:0 16px 32px rgba(var(--silver-rgb),.35),0 6px 14px rgba(0,0,0,.25)}
.more{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.24em;color:var(--accent-ink)}
.more:hover{text-decoration:underline;text-underline-offset:4px}
.js .reveal{opacity:0;transform:translateY(18px);transition:opacity .6s var(--ease),transform .6s var(--ease)}
.js .reveal.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.js .reveal{opacity:1;transform:none;transition:none}}

.nav{position:sticky;top:0;z-index:50;background:var(--nav-bg);-webkit-backdrop-filter:blur(12px) saturate(1.1);backdrop-filter:blur(12px) saturate(1.1);border-bottom:1px solid rgba(var(--fg-rgb),.08)}
.nav-in{max-width:1320px;margin:0 auto;padding:0 28px;height:72px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.logo img{height:26px;width:auto}
.logo-l{display:none}
[data-theme="light"] .logo-d{display:none}
[data-theme="light"] .logo-l{display:block}
.links{display:flex;gap:28px}
.links a{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.22em;color:rgba(var(--fg-rgb),.72)}
.links a:hover{color:var(--silver);text-decoration:underline;text-underline-offset:4px}
.links a[aria-current]{color:var(--fg);text-decoration:underline;text-decoration-color:var(--cta);text-decoration-thickness:2px;text-underline-offset:8px}
.nav-act{display:flex;align-items:center;gap:14px}
.theme-btn{background:transparent;border:1px solid rgba(var(--fg-rgb),.22);color:var(--fg);width:34px;height:34px;display:grid;place-items:center;cursor:pointer}
.nav-cta{padding:12px 22px}
.menu{display:none;position:relative}
.menu summary{list-style:none;cursor:pointer;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.22em;padding:10px 0}
.menu summary::-webkit-details-marker{display:none}
.menu-panel{position:fixed;left:0;right:0;top:72px;background:var(--bg);border-bottom:1px solid rgba(var(--fg-rgb),.08);padding:24px 28px 32px;display:flex;flex-direction:column;gap:18px}
.menu-panel a{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.22em}
.menu-panel .btn{align-self:flex-start;margin-top:8px}
@media (max-width:1080px){.links,.nav-cta{display:none}.menu{display:block}}

.hero{padding:120px 0 96px;background:var(--bg)}
.display{font-family:var(--font-display);font-weight:400;font-size:clamp(56px,11vw,160px);line-height:.95;letter-spacing:-.01em;max-width:12ch;text-wrap:balance}
.hero-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:40px}
.lede{font-size:clamp(18px,2vw,24px);line-height:1.65;color:rgba(var(--fg-rgb),.72);max-width:560px;text-wrap:pretty}
.rss{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.24em;color:var(--silver)}

.tex-sec{position:relative;overflow:hidden;padding:96px 0 120px;background:var(--bg);border-top:1px solid rgba(var(--fg-rgb),.06)}
.tex{position:absolute;inset:0;background-position:center;background-size:cover;background-repeat:no-repeat;opacity:.38;pointer-events:none}
[data-theme="light"] .tex{filter:invert(1) grayscale(1);opacity:.22;mix-blend-mode:multiply}
.tex-in{position:relative;z-index:2}

.media{position:relative;display:block;aspect-ratio:4/3;overflow:hidden;background:var(--bg-card)}
.media .fb{position:absolute;inset:0;display:grid;place-items:center;background-position:center;background-size:cover}
.media .fb::before{content:'';position:absolute;inset:0;background:inherit;opacity:.5}
.media .fb img{position:relative;width:64px;height:auto;opacity:.7}
[data-theme="light"] .media .fb img{filter:invert(1)}
[data-theme="light"] .media .fb::before{filter:invert(1) grayscale(1);opacity:.3}
.media img.cover{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s var(--ease)}
a:hover .media img.cover,.media:hover img.cover{transform:scale(1.03)}

.feature{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:56px;align-items:center}
.feature .media{aspect-ratio:16/11}
.feature-title{font-family:var(--font-display);font-weight:400;font-size:clamp(34px,4.4vw,60px);line-height:1.05;margin:18px 0 20px;text-wrap:balance}
.excerpt{font-size:17px;line-height:1.72;color:rgba(var(--fg-rgb),.72);margin-bottom:26px;text-wrap:pretty}
.list-head{margin:112px 0 40px;display:flex;align-items:center;gap:20px}
.list-head::after{content:'';flex:1;height:1px;background:rgba(var(--silver-rgb),.3)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:56px 32px}
.card-title{font-family:var(--font-display);font-weight:400;font-size:clamp(24px,2.4vw,30px);line-height:1.15;margin:12px 0 12px;text-wrap:balance}
.card .meta{margin-top:22px}
.card .excerpt{font-size:15px;margin-bottom:18px}
@media (max-width:860px){.feature{grid-template-columns:1fr;gap:28px}.list-head{margin-top:80px}}

.empty{max-width:640px}
.h2{font-family:var(--font-display);font-weight:400;font-size:clamp(36px,6vw,72px);line-height:1.02;margin:18px 0 22px;text-wrap:balance}
.empty p{font-size:17px;line-height:1.72;color:rgba(var(--fg-rgb),.72);margin-bottom:32px}

.post-hero{padding:112px 0 64px}
.post-hero .wrap{max-width:1000px}
.post-title{font-family:var(--font-display);font-weight:400;font-size:clamp(44px,7vw,104px);line-height:1.0;letter-spacing:-.01em;text-wrap:balance}
.dek{font-size:clamp(19px,2vw,24px);line-height:1.6;color:rgba(var(--fg-rgb),.72);max-width:720px;margin-top:28px;text-wrap:pretty}
.post-hero .meta{margin-top:36px}
.post-figure{max-width:1216px;margin:0 auto 80px;padding:0 28px}
.post-figure img{width:100%;aspect-ratio:16/9;object-fit:cover;background:var(--bg-card)}
.prose{max-width:756px;margin:0 auto;padding:0 28px;font-size:19px;line-height:1.78;color:rgba(var(--fg-rgb),.84);text-wrap:pretty}
.prose>*+*{margin-top:1.25em}
.prose h2{font-family:var(--font-display);font-weight:400;font-size:clamp(30px,3.4vw,42px);line-height:1.12;color:var(--fg);margin-top:2em}
.prose h3{font-size:22px;font-weight:700;line-height:1.3;color:var(--fg);margin-top:1.8em}
.prose h4{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.24em;color:var(--silver);margin-top:2em}
.prose a{color:var(--accent-ink);text-decoration:underline;text-underline-offset:4px}
.prose strong{color:var(--fg)}
.prose blockquote{font-family:var(--font-display);font-size:clamp(26px,3vw,36px);line-height:1.25;color:var(--fg);padding:1.1em 0;margin:2em 0;border-top:1px solid rgba(var(--silver-rgb),.4);border-bottom:1px solid rgba(var(--silver-rgb),.4)}
.prose blockquote p+p{margin-top:.6em}
.prose ul,.prose ol{padding-left:1.2em}
.prose li+li{margin-top:.5em}
.prose img,.prose video,.prose iframe{max-width:100%;height:auto}
.prose figure,.prose>img{margin:2.2em 0}
.prose figcaption{font-size:14px;line-height:1.6;color:var(--silver);margin-top:12px}
.prose hr{border:0;width:48px;height:1px;background:var(--silver);margin:3em auto}
.prose code{font-size:.88em;background:var(--bg-card);padding:.12em .36em}
.prose pre{overflow:auto;background:var(--bg-card);padding:20px;font-size:15px}
.prose pre code{background:none;padding:0}
.prose table{width:100%;border-collapse:collapse;font-size:16px}
.prose th,.prose td{text-align:left;padding:10px 12px;border-bottom:1px solid rgba(var(--fg-rgb),.12)}
.post-foot{max-width:756px;margin:72px auto 120px;padding:0 28px}

.cta-band{background:var(--cta);color:#0B0B0B;padding:120px 0;text-align:center}
.cta-band .eyebrow{color:#0B0B0B}
.cta-band h2{font-family:var(--font-display);font-weight:400;font-size:clamp(36px,6vw,80px);line-height:1.0;letter-spacing:-.01em;margin:26px auto 26px;max-width:760px}
.cta-band p{font-size:16px;line-height:1.72;margin-bottom:42px}
.cta-band a.dark{display:inline-block;background:#111111;color:#FFFFFF;padding:18px 48px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.24em;transition:transform .2s var(--ease)}
.cta-band a.dark:hover{color:#FFFFFF;transform:translateY(-3px)}

.foot{border-top:1px solid rgba(var(--fg-rgb),.08);padding:56px 0}
.foot .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px}
.foot-links{display:flex;flex-wrap:wrap;gap:24px}
.foot-links a{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.22em;color:rgba(var(--fg-rgb),.62)}
.foot-links a:hover{color:var(--silver)}
.copy{font-size:12px;color:var(--silver);width:100%}
`;

const THEME_BOOT = "(function(){var d=document.documentElement;d.classList.add('js');try{d.setAttribute('data-theme',localStorage.getItem('neg_theme')==='light'?'light':'dark')}catch(e){}})();";

const RUNTIME = "document.querySelectorAll('[data-theme-toggle]').forEach(function(b){b.addEventListener('click',function(){var d=document.documentElement;var n=d.getAttribute('data-theme')==='light'?'dark':'light';d.setAttribute('data-theme',n);try{localStorage.setItem('neg_theme',n)}catch(e){}})});"
  + "(function(){var els=document.querySelectorAll('.reveal');if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(e){io.observe(e)})})();";

const THEME_ICON = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/></svg>';

function mainLinks(o) {
  return [
    ['Home', `${o.main}/`],
    ['What We Offer', `${o.main}/#/what-we-offer`],
    ['byNEXT', `${o.main}/#/bynext`],
    ['Thoughts', `${o.main}/#/thoughts`],
    ['Blog', o.home, true],
    ['Policy No. 001', `${o.main}/#/policy`],
  ];
}

function header(o) {
  const links = mainLinks(o).map(([l, h, cur]) => `<a href="${esc(h)}"${cur ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  return `<header class="nav"><div class="nav-in">
<a class="logo" href="${esc(o.main)}/" aria-label="Next Experience Group home"><img class="logo-d" src="${o.asset('logo-white.png')}" alt="Next Experience Group"><img class="logo-l" src="${o.asset('logo-black.png')}" alt="Next Experience Group"></a>
<nav class="links" aria-label="Main">${links}</nav>
<div class="nav-act"><button class="theme-btn" type="button" data-theme-toggle aria-label="Switch light or dark mode">${THEME_ICON}</button><a class="btn nav-cta" href="${esc(o.main)}/#/contact">Let's Talk</a>
<details class="menu"><summary>Menu</summary><div class="menu-panel">${links}<a class="btn" href="${esc(o.main)}/#/contact">Let's Talk</a></div></details></div>
</div></header>`;
}

function footer(o) {
  return `<footer class="foot"><div class="wrap">
<a class="logo" href="${esc(o.main)}/" aria-label="Next Experience Group home"><img class="logo-d" src="${o.asset('logo-white.png')}" alt="Next Experience Group"><img class="logo-l" src="${o.asset('logo-black.png')}" alt="Next Experience Group"></a>
<div class="foot-links"><a href="${esc(o.main)}/">Main site</a><a href="${esc(o.main)}/#/thoughts">Thoughts</a><a href="${o.home}">Blog</a><a href="${o.rss}">RSS</a><a href="${esc(o.main)}/#/contact">Let's Talk</a></div>
<div class="copy">© ${new Date().getFullYear()} Next Experience Group LLC</div>
</div></footer>`;
}

function layout(o, { title, description, canonical, ogType = 'website', ogTitle, ogImage, jsonld, body, noindex }) {
  const img = ogImage || `${o.site}/assets/og-default.jpg`;
  const ld = jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : '';
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:site_name" content="Next Experience Group">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle || title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="alternate" type="application/rss+xml" title="Next Experience Group — Blog" href="${esc(o.site)}/rss.xml">
<link rel="icon" type="image/png" href="${o.asset('favicon.png')}">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/jge5wqd.css">
<script>${THEME_BOOT}</script>
<style>${CSS}</style>
${ld}
</head>
<body>
${header(o)}
<main>${body}</main>
${footer(o)}
<script>${RUNTIME}</script>
</body>
</html>`;
}

function metaLine(p) {
  return [fmtDate(p.date), p.author].filter(Boolean).map(esc).join(' · ');
}

function media(p, o, eager) {
  const fb = `<span class="fb" style="background-image:url('${o.asset('org2.jpg')}')"><img src="${o.asset('ne-white.png')}" alt=""></span>`;
  const img = p.hero ? `<img class="cover" src="${esc(p.hero)}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async" onerror="this.remove()">` : '';
  return `<a class="media" href="${o.post(p.slug)}" tabindex="-1" aria-hidden="true">${fb}${img}</a>`;
}

function card(p, o) {
  return `<article class="card reveal">${media(p, o)}<div class="meta">${metaLine(p)}</div><h3 class="card-title"><a href="${o.post(p.slug)}">${esc(p.title)}</a></h3>${p.excerpt ? `<p class="excerpt">${esc(p.excerpt)}</p>` : ''}<a class="more" href="${o.post(p.slug)}">Read →</a></article>`;
}

function texSection(o, inner) {
  return `<section class="tex-sec"><div class="tex" aria-hidden="true" style="background-image:url('${o.asset('org2.jpg')}')"></div><div class="wrap tex-in">${inner}</div></section>`;
}

function ctaBand(o) {
  return `<section class="cta-band"><div class="wrap"><div class="eyebrow">In defiance of ordinary.</div><h2>Ready to build something better?</h2><p>Tell us where you are. We'll tell you where we can take you.</p><a class="dark" href="${esc(o.main)}/#/contact">Let's Talk</a></div></section>`;
}

export function renderIndex(posts, o) {
  const hero = `<section class="hero"><div class="wrap">
<div class="eyebrow reveal">Blog</div><div class="rule reveal"></div>
<h1 class="display reveal">Notes from the practice.</h1>
<div class="hero-foot reveal"><p class="lede">Writing from Next Experience Group on hospitality, guest experience, and the business behind them.</p><a class="rss" href="${o.rss}">RSS feed</a></div>
</div></section>`;
  let inner;
  if (!posts.length) {
    inner = `<div class="empty reveal"><div class="eyebrow">Nothing yet</div><h2 class="h2">The first post is on its way.</h2><p>Until then, our podcasts, books, and talks live on Thoughts.</p><a class="btn" href="${esc(o.main)}/#/thoughts">Visit Thoughts</a></div>`;
  } else {
    const [f, ...rest] = posts;
    inner = `<article class="feature reveal">${media(f, o, true)}<div><div class="meta">${metaLine(f)}</div><h2 class="feature-title"><a href="${o.post(f.slug)}">${esc(f.title)}</a></h2>${f.excerpt ? `<p class="excerpt">${esc(f.excerpt)}</p>` : ''}<a class="more" href="${o.post(f.slug)}">Read the post →</a></div></article>`
      + (rest.length ? `<div class="list-head"><div class="eyebrow">Earlier posts</div></div><div class="grid">${rest.map((p) => card(p, o)).join('')}</div>` : '');
  }
  return layout(o, {
    title: 'Blog — Next Experience Group',
    description: 'Writing from Next Experience Group on hospitality, guest experience, and the business behind them.',
    canonical: `${o.site}/`,
    body: hero + texSection(o, inner) + ctaBand(o),
  });
}

export function renderPost(p, all, o) {
  const url = `${o.site}/${p.slug}`;
  const img = p.ogImage || p.hero;
  const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);
  const body = `<article>
<header class="post-hero"><div class="wrap">
<a class="eyebrow reveal" href="${o.home}">Blog</a><div class="rule reveal"></div>
<h1 class="post-title reveal">${esc(p.title)}</h1>
${p.excerpt ? `<p class="dek reveal">${esc(p.excerpt)}</p>` : ''}
${metaLine(p) ? `<div class="meta reveal">${metaLine(p)}</div>` : ''}
</div></header>
${p.hero ? `<figure class="post-figure reveal"><img src="${esc(p.hero)}" alt="${esc(p.title)}" fetchpriority="high" onerror="this.parentNode.remove()"></figure>` : ''}
<div class="prose">${p.body}</div>
<div class="post-foot"><a class="more" href="${o.home}">← All posts</a></div>
</article>`
    + (related.length ? texSection(o, `<div class="list-head" style="margin-top:0"><div class="eyebrow">More from the blog</div></div><div class="grid">${related.map((r) => card(r, o)).join('')}</div>`) : '')
    + ctaBand(o);
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: clip(p.title, 110),
    description: p.description,
    ...(img ? { image: [img] } : {}),
    ...(p.iso ? { datePublished: p.iso, dateModified: p.iso } : {}),
    ...(p.author ? { author: { '@type': 'Person', name: p.author } } : { author: { '@type': 'Organization', name: 'Next Experience Group' } }),
    publisher: { '@type': 'Organization', name: 'Next Experience Group', logo: { '@type': 'ImageObject', url: `${o.site}/assets/logo-black.png` } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
  };
  return layout(o, {
    title: `${p.title} — Next Experience Group`,
    description: p.description,
    canonical: url,
    ogType: 'article',
    ogTitle: p.ogTitle || p.title,
    ogImage: img,
    jsonld,
    body,
  });
}

export function render404(o) {
  const body = `<section class="hero" style="min-height:70vh"><div class="wrap">
<div class="eyebrow">404</div><div class="rule"></div>
<h1 class="display">This page isn't here.</h1>
<div class="hero-foot" style="flex-direction:column;align-items:flex-start;gap:36px"><p class="lede">The post may have moved, or the link may be mistyped.</p><a class="btn" href="${o.home}">Back to the blog</a></div>
</div></section>`;
  return layout(o, { title: 'Page not found — Next Experience Group', description: 'This page could not be found.', noindex: true, body });
}

export function renderRss(posts, o) {
  const items = posts.slice(0, 50).map((p) => `<item>
<title>${cdata(p.title)}</title>
<link>${o.site}/${p.slug}</link>
<guid isPermaLink="true">${o.site}/${p.slug}</guid>
${p.date ? `<pubDate>${p.date.toUTCString()}</pubDate>` : ''}
${p.author ? `<dc:creator>${cdata(p.author)}</dc:creator>` : ''}
<description>${cdata(p.excerpt || p.description)}</description>
<content:encoded>${cdata(p.body)}</content:encoded>
</item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>Next Experience Group — Blog</title>
<link>${o.site}/</link>
<description>Writing from Next Experience Group on hospitality, guest experience, and the business behind them.</description>
<language>en-us</language>
<atom:link href="${o.site}/rss.xml" rel="self" type="application/rss+xml"/>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
</channel>
</rss>`;
}

export function renderSitemap(posts, o) {
  const urls = [`<url><loc>${o.site}/</loc></url>`].concat(posts.map((p) => `<url><loc>${o.site}/${p.slug}</loc>${p.iso ? `<lastmod>${p.iso.slice(0, 10)}</lastmod>` : ''}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}
