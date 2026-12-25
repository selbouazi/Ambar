/**
 * Genera el HTML de cada ruta al compilar: Google y los previsualizadores de
 * enlaces ven el contenido, el título y el canonical de cada página sin
 * ejecutar JavaScript. También escribe sitemap.xml y robots.txt.
 *
 * Lo llama `npm run build`, después de las dos compilaciones de Vite.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const {
  render,
  site,
  SITE_URL,
  OG_IMAGE,
  OG_LOCALE,
  LANGS,
  copyFor,
  dirOf,
  localizePath,
  buildRestaurantJsonLd,
  buildMenuJsonLd,
  buildFaqJsonLd,
} = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)

/** Páginas que hay en los tres idiomas. Las legales y la 404, solo en castellano. */
const PAGINAS = ['/', '/carta', '/el-local', '/resenas']
const RUTAS = [
  ...LANGS.flatMap((lang) => PAGINAS.map((pagina) => localizePath(pagina, lang))),
  '/aviso-legal',
  '/politica-de-cookies',
  '/404',
]

/** `/` → index.html, `/ca` → ca.html, `/ca/carta` → ca/carta.html. */
const archivoDe = (ruta) => (ruta === '/' ? 'index.html' : `${ruta.slice(1)}.html`)

/** Versiones de una página en cada idioma, para hreflang y el sitemap. */
function alternos(head) {
  if (head.soloEs || head.basePath === '/404') return []
  const url = (lang) => `${SITE_URL}${localizePath(head.basePath, lang)}`
  return [...LANGS.map((lang) => [lang, url(lang)]), ['x-default', url('es')]]
}

/** Texto alternativo de la imagen para compartir. */
const OG_ALT = {
  es: `${site.shortName}, restaurante halal en El Vendrell`,
  ca: `${site.shortName}, restaurant halal al Vendrell`,
  ar: `${site.shortName}، مطعم حلال في El Vendrell`,
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const meta = (attr, clave, valor) => `<meta ${attr}="${clave}" content="${esc(valor)}" />`
const jsonLd = (id, datos) =>
  `<script type="application/ld+json" id="${id}">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`

function cabecera(head, ruta) {
  const { title, description, lang } = head
  const url = ruta === '/404' ? null : `${SITE_URL}${ruta}`
  return [
    `<title>${esc(title)}</title>`,
    meta('name', 'description', description),
    url && `<link rel="canonical" href="${url}" />`,
    meta('name', 'robots', url ? 'index, follow' : 'noindex'),
    ...alternos(head).map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}" />`),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', site.name),
    meta('property', 'og:locale', OG_LOCALE[lang]),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    url && meta('property', 'og:url', url),
    meta('property', 'og:image', OG_IMAGE),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', OG_ALT[lang]),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', OG_IMAGE),
    jsonLd('jsonld-restaurant', buildRestaurantJsonLd()),
    head.withMenuJsonLd && jsonLd('jsonld-menu', buildMenuJsonLd(lang)),
    head.withFaqJsonLd && jsonLd('jsonld-faq', buildFaqJsonLd(copyFor(lang).info.faq)),
  ]
    .filter(Boolean)
    .join('\n    ')
}

const plantilla = readFileSync('dist/index.html', 'utf8')
const HUECO_CABECERA = /<!-- cabecera:inicio -->[\s\S]*<!-- cabecera:fin -->/
const HUECO_PAGINA = '<div id="root"></div>'
if (!HUECO_CABECERA.test(plantilla)) throw new Error('index.html no tiene las marcas cabecera:inicio y cabecera:fin')
if (!plantilla.includes(HUECO_PAGINA)) throw new Error(`index.html no tiene ${HUECO_PAGINA}`)

const paginas = RUTAS.map((ruta) => ({ ruta, ...render(ruta) }))

for (const { ruta, html, head } of paginas) {
  if (!head.title) throw new Error(`La ruta ${ruta} no ha dejado datos de cabecera (falta <Seo>)`)
  const pagina = plantilla
    .replace(HUECO_CABECERA, () => cabecera(head, ruta))
    .replace('<html lang="es">', `<html lang="${head.lang}" dir="${dirOf(head.lang)}">`)
    .replace(HUECO_PAGINA, () => `<div id="root">${html}</div>`)
  const destino = resolve('dist', archivoDe(ruta))
  mkdirSync(dirname(destino), { recursive: true })
  writeFileSync(destino, pagina)
}

const hoy = new Date().toISOString().slice(0, 10)
const urls = paginas
  .filter(({ ruta }) => ruta !== '/404')
  .map(({ ruta, head }) =>
    [
      '  <url>',
      `    <loc>${SITE_URL}${ruta}</loc>`,
      `    <lastmod>${hoy}</lastmod>`,
      ...alternos(head).map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href}" />`),
      '  </url>',
    ].join('\n'),
  )
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
)
// /api/ fuera: que los buscadores no gasten consultas a Google al leer la web.
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

rmSync('dist-ssr', { recursive: true, force: true })
console.log(`HTML generado para ${RUTAS.length} rutas, sitemap.xml y robots.txt`)
