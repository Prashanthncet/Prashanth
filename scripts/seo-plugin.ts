import type { Plugin } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderStaticHtml } from './static-html.ts'
import { PAGES, SEO } from '../src/lib/seo.ts'

/**
 * - fills %SITE_URL% placeholders in index.html
<<<<<<< HEAD
 * - injects a crawlable static snapshot into <div id="root"> (build only)
 * - emits robots.txt, sitemap.xml (home + every section page) and llms.txt
 * - writes dist/<slug>.html per section with its own title, description, canonical and breadcrumb
=======
 * - injects a noscript crawlable static snapshot (never flashes during JS load)
 * - emits robots.txt, sitemap.xml and llms.txt
>>>>>>> 6a27ebd (feat: redesign portfolio with cinematic 3D tech corridor and editorial bento UI)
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
      if (isBuild) {
        out = out.replace(
          '</body>',
          `  <noscript>${renderStaticHtml()}</noscript>\n  </body>`,
        )
      }
      return out
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`,
      })
      const url = (loc: string, priority: string, extra = '') =>
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>${extra}\n  </url>`
      const image = `\n    <image:image><image:loc>${base}/images/prashanth-hero.jpg</image:loc><image:title>Prashanth B portrait</image:title></image:image>`
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[url(`${base}/`, '1.0', image), ...PAGES.map((p) => url(`${base}/${p.slug}`, p.priority))].join('\n')}\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: `# Prashanth B — Portfolio\n\n> MERN Stack Developer, AI Engineer & Technical Trainer at Toriiminds, based in Yelahanka, Bangalore, India. Also known as prashanth.b, prashanthb05 and Prashanthncet.\n\n- [Portfolio](${base}/): projects, experience, skills, certifications and contact details\n${PAGES.map((p) => `- [${p.name}](${base}/${p.slug}): ${p.description}\\n`).join('')}- [GitHub](https://github.com/Prashanthncet)\n- [GitHub (secondary)](https://github.com/prashanth0501)\n- [LinkedIn](https://www.linkedin.com/in/prashanthb05/)\n`,
      })
    },
    writeBundle(options) {
      const dir = options.dir ?? 'dist'
      const home = readFileSync(join(dir, 'index.html'), 'utf8')
      const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
      // swap the content of one tag; fail the build if index.html no longer has it
      const swap = (html: string, re: RegExp, value: string, what: string) => {
        if (!re.test(html)) throw new Error(`seo pages: index.html has no ${what}`)
        return html.replace(re, (_m, head: string, tail: string) => `${head}${value}${tail}`)
      }
      for (const p of PAGES) {
        const loc = `${base}/${p.slug}`
        let html = swap(home, /(<title>)[^<]*(<\/title>)/, esc(p.title), 'title')
        html = swap(html, /(<meta name="description" content=")[^"]*(")/, esc(p.description), 'description')
        html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, loc, 'canonical')
        html = html.replace(/(<link rel="alternate" hreflang="[^"]+" href=")[^"]*(")/g, `$1${loc}$2`)
        html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, loc, 'og:url')
        html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, esc(p.title), 'og:title')
        html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, esc(p.description), 'og:description')
        html = swap(html, /(<meta name="twitter:title" content=")[^"]*(")/, esc(p.title), 'twitter:title')
        html = swap(html, /(<meta name="twitter:description" content=")[^"]*(")/, esc(p.description), 'twitter:description')
        const crumbs = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Prashanth B', item: `${base}/` },
            { '@type': 'ListItem', position: 2, name: p.name, item: loc },
          ],
        }
        html = html.replace('</head>', `    <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n  </head>`)
        writeFileSync(join(dir, `${p.slug}.html`), html)
      }
      console.log(`portfolio-seo: ${PAGES.length} section pages + sitemap.xml (home: ${SEO.title})`)
    },
  }
}
