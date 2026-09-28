import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
import * as R from './render.mjs';

const OUT = 'dist';
const src = process.env.POSTS_URL;
let raw = [];

if (!src) {
  console.warn('POSTS_URL is not set. Building with no posts.');
} else {
  const headers = { accept: 'application/json' };
  if (process.env.POSTS_TOKEN) headers.authorization = `Bearer ${process.env.POSTS_TOKEN}`;
  const res = await fetch(src, { headers });
  if (!res.ok) throw new Error(`Fetching posts failed: ${res.status} ${res.statusText}`);
  raw = await res.json();
}

const origin = src ? new URL(src).origin : '';
const posts = R.normalize(raw, { origin });
const rawCount = Array.isArray(raw) ? raw.length : (raw && (raw.posts || raw.data || raw.items || raw.results) || []).length;
if (rawCount !== posts.length) console.warn(`Skipped ${rawCount - posts.length} post(s) missing a title/slug, duplicated, or using a reserved slug.`);

const o = R.prodOpts(process.env);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp('assets', `${OUT}/assets`, { recursive: true });

await writeFile(`${OUT}/index.html`, R.renderIndex(posts, o));
for (const p of posts) await writeFile(`${OUT}/${p.slug}.html`, R.renderPost(p, posts, o));
await writeFile(`${OUT}/404.html`, R.render404(o));
await writeFile(`${OUT}/rss.xml`, R.renderRss(posts, o));
await writeFile(`${OUT}/sitemap.xml`, R.renderSitemap(posts, o));
await writeFile(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${o.site}/sitemap.xml\n`);

console.log(`Built ${posts.length} post(s).`);
