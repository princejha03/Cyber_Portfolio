/**
 * Vite plugin for the few places that need the site's full address: the
 * canonical link, link previews and the sitemap. Without an address the page
 * is left as it is and no sitemap is written.
 */
export function publicAddress(siteUrl) {
  const origin = siteUrl ? new URL(siteUrl).origin : '';
  return {
    name: 'public-address',
    transformIndexHtml(html) {
      if (!origin) return html;
      return {
        html: html.replace('content="/og-image.png"', `content="${origin}/og-image.png"`),
        tags: [
          { tag: 'link', attrs: { rel: 'canonical', href: `${origin}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:url', content: `${origin}/` }, injectTo: 'head' },
        ],
      };
    },
    generateBundle() {
      if (!origin) return;
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc></url>\n</urlset>\n`,
      });
    },
  };
}
