import type { Plugin } from 'vite'
import { renderStaticHtml } from './static-html.ts'

/**
 * - fills %SITE_URL% placeholders in index.html
 * - injects a crawlable static snapshot into <div id="root"> (build only)
 * - emits robots.txt, sitemap.xml and llms.txt
 */
export function seoPlugin(siteUrl: string): Plugin {
  const base = siteUrl.replace(/\/+$/, '')
  let isBuild = false
  return {
    name: 'portfolio-seo',
    configResolved: (c) => {
      isBuild = c.command === 'build'
    },
    transformIndexHtml: (html) => {
      let out = html.replaceAll('%SITE_URL%', base)
      if (isBuild) out = out.replace('<div id="root"></div>', `<div id="root">${renderStaticHtml()}</div>`)
      return out
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  <url>\n    <loc>${base}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n    <image:image><image:loc>${base}/images/prashanth-hero.jpg</image:loc><image:title>Prashanth B portrait</image:title></image:image>\n  </url>\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: `# Prashanth B — Portfolio\n\n> MERN Stack Developer, AI Engineer & Technical Trainer at Toriiminds, based in Yelahanka, Bangalore, India. Also known as prashanth.b, prashanthb05 and Prashanthncet.\n\n- [Portfolio](${base}/): projects, experience, skills, certifications and contact details\n- [GitHub](https://github.com/Prashanthncet)\n- [GitHub (secondary)](https://github.com/prashanth0501)\n- [LinkedIn](https://www.linkedin.com/in/prashanthb05/)\n`,
      })
    },
  }
}
