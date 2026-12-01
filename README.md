# tcbegley.com

Personal website and blog, built with [Astro](https://astro.build). Astro builds
the Markdown and MDX content to static HTML; the photo gallery and the Bayesian
billiards demo use React islands.

## Development

Use Node.js 24.

```sh
npm ci
npm run dev
```

Use `npm run check` for Astro diagnostics, `npm run build` to generate `dist/`,
and `npm start` to preview the production build.

Set `FLICKR_API_KEY` in `.env.local` or in your build environment to populate
`/photos`. Astro fetches the album at build time and never sends the key to the
browser. Without a key, the page links to Flickr instead.

Blog posts live in `src/content/blog/` and are published at
`/blog/posts/<filename>`. The first listing is at `/blog`; subsequent pages use
`/blog/2`, etc.

## Deployment

Vercel builds and publishes updates pushed to `main`. The project uses the Astro
framework preset, Node.js 24, and the default `dist/` output. Configure
`FLICKR_API_KEY` on Vercel to include the gallery. Legacy redirects live in
`vercel.json` and are applied by Vercel, not by Astro's local preview.
