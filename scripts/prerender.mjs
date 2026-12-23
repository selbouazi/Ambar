// Genera el HTML de cada ruta al compilar: Google y los previsualizadores de
// enlaces ven el contenido, el título y el canonical de cada página sin
// ejecutar JavaScript. Adaptado de la plantilla prerender-idiomas.mjs.
// Uso (lo llama `npm run build`): node scripts/prerender.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const ssr = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)
const { render, SITE_URL, site, copyFor, dirOf, LANGS, localizePath, OG_LOCALE, buildRestaurantJsonLd, buildMenuJsonLd, buildFaqJsonLd } = ssr

const plantilla = readFileSync('dist/index.html', 'utf8')

// [ruta, archivo, en el sitemap]. Castellano en la raíz, catalán en /ca y
// árabe en /ar (las páginas legales, solo en castellano). Con cleanUrls, /ca sirve ca.html
// y /ca/carta sirve ca/carta.html.
const RUTAS = [
  ['/', 'index.html', true],
  ['/carta', 'carta.html', true],
  ['/el-local', 'el-local.html', true],
  ['/resenas', 'resenas.html', true],
  ['/aviso-legal', 'aviso-legal.html', true],
  ['/politica-de-cookies', 'politica-de-cookies.html', true],
  ['/404', '404.html', false],
  ['/ca', 'ca.html', true],
  ['/ca/carta', 'ca/carta.html', true],
  ['/ca/el-local', 'ca/el-local.html', true],
  ['/ca/resenas', 'ca/resenas.html', true],
  ['/ar', 'ar.html', true],
  ['/ar/carta', 'ar/carta.html', true],
  ['/ar/el-local', 'ar/el-local.html', true],
  ['/ar/resenas', 'ar/resenas.html', true],
]

/** Versiones de una página en cada idioma, para hreflang y el sitemap. */
function alternos(head) {
  if (head.soloEs || head.basePath === '/404') return []
  const url = (l) => `${SITE_URL}${localizePath(head.basePath, l)}`
  return [...LANGS.map((l) => [l, url(l)]), ['x-default', url('es')]]
}

/** Texto alternativo de la imagen para compartir. */
const OG_ALT = {
  es: `${site.shortName}, restaurante halal en El Vendrell`,
  ca: `${site.shortName}, restaurant halal al Vendrell`,
  ar: `${site.shortName}، مطعم حلال في El Vendrell`,
}

const idioma = (head) => (head.soloEs ? 'es' : head.lang)
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const ld = (id, data) =>
  `<script type="application/ld+json" id="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

function cabecera(head, ruta) {
  const url = ruta === '/404' ? null : `${SITE_URL}${ruta}`
  const lang = idioma(head)
  const copy = copyFor(lang)
  const img = head.image
  const lineas = [
    `<title>${esc(head.title)}</title>`,
    `<meta name="description" content="${esc(head.description)}" />`,
    url ? `<link rel="canonical" href="${url}" />` : '<meta name="robots" content="noindex" />',
    url && '<meta name="robots" content="index, follow" />',
    ...alternos(head).map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}" />`),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    `<meta property="og:title" content="${esc(head.title)}" />`,
    `<meta property="og:description" content="${esc(head.description)}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(OG_ALT[lang])}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(head.title)}" />`,
    `<meta name="twitter:description" content="${esc(head.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    ld('jsonld-restaurant', buildRestaurantJsonLd()),
    head.withMenuJsonLd && ld('jsonld-menu', buildMenuJsonLd(lang)),
    head.withFaqJsonLd && ld('jsonld-faq', buildFaqJsonLd(copy.info.faq)),
  ]
  return lineas.filter(Boolean).join('\n    ')
}

const MARCA_INICIO = '<!-- cabecera:inicio -->'
const MARCA_FIN = '<!-- cabecera:fin -->'
const [antes, resto] = plantilla.split(MARCA_INICIO)
if (!resto) throw new Error('index.html no tiene la marca <!-- cabecera:inicio -->')
const despues = resto.split(MARCA_FIN)[1]
if (despues === undefined) throw new Error('index.html no tiene la marca <!-- cabecera:fin -->')
if (!plantilla.includes('<div id="root"></div>')) throw new Error('index.html no tiene <div id="root"></div>')

const cabeceras = new Map()
for (const [ruta, archivo] of RUTAS) {
  const { html, head } = render(ruta)
  cabeceras.set(ruta, head)
  if (!head.title) throw new Error(`La ruta ${ruta} no ha dejado datos de cabecera (falta <Seo>)`)
  const lang = idioma(head)
  const pagina = `${antes}${cabecera(head, ruta)}${despues}`
    .replace('<html lang="es">', `<html lang="${lang}" dir="${dirOf(lang)}">`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
  const destino = resolve('dist', archivo)
  mkdirSync(dirname(destino), { recursive: true })
  writeFileSync(destino, pagina)
}

const hoy = new Date().toISOString().slice(0, 10)
const urls = RUTAS.filter(([, , mapa]) => mapa)
  .map(([ruta]) => {
    const enlaces = alternos(cabeceras.get(ruta))
      .map(([l, href]) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${href}" />`)
      .join('')
    return `  <url>\n    <loc>${SITE_URL}${ruta}</loc>\n    <lastmod>${hoy}</lastmod>${enlaces}\n  </url>`
  })
  .join('\n')
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
)
// /api/ fuera: que los buscadores no gasten consultas a Google al leer la web.
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

rmSync('dist-ssr', { recursive: true, force: true })
console.log(`HTML generado para ${RUTAS.length} rutas, sitemap.xml y robots.txt`)
