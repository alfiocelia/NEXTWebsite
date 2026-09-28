# NEG Blog

Static blog for blog.nextexperience.group. Every build fetches posts from `POSTS_URL` and writes plain HTML, so posts are in the served page and indexable.

## Output
- `/`: post index, newest first
- `/[slug]`: post page with title, meta description, canonical, Open Graph, Twitter card, JSON-LD Article
- `/rss.xml`: RSS feed (`/blog/rss.xml` redirects here)
- `/sitemap.xml`, `/robots.txt`
- Unknown paths: 404 page with a link back to the index

## Endpoint format
The endpoint returns an array of posts, or an object with `posts`, `data`, `items` or `results`:

```json
[{ "title": "", "slug": "", "excerpt": "", "body": "<p>HTML</p>", "hero_image": "https://…",
   "author": "", "published_at": "2026-09-28T12:00:00Z", "meta_description": "",
   "og_title": "", "og_image": "https://…" }]
```

Fallbacks:
- Posts without a `title` or `slug` are skipped.
- `meta_description` falls back to `excerpt`, then to the start of the body.
- `og_title` falls back to `title`.
- `og_image` falls back to `hero_image`, then to the default brand card.

## Environment variables (Vercel → Settings → Environment Variables)
- `POSTS_URL` (required): the JSON endpoint
- `POSTS_TOKEN` (optional): sent as `Authorization: Bearer …`
- `BLOG_URL` (optional): defaults to `https://blog.nextexperience.group`
- `MAIN_URL` (optional): defaults to `https://www.nextexperience.group`

If a fetch fails, the build fails and the previous version stays live.
