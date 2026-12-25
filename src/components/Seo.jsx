import { createContext, useContext, useEffect } from 'react'
import { SITE_URL } from '../data/direccion'
import { site } from '../data/site'
import { copyFor, dirOf, esSoloEs, LANGS, localizePath, OG_LOCALE, useLang } from '../i18n'
import { buildFaqJsonLd, buildMenuJsonLd, buildRestaurantJsonLd, OG_IMAGE } from '../lib/jsonld'

/** Busca una etiqueta de <head> y, si no está, la crea. */
function etiqueta(selector, tag, atributos) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = Object.assign(document.createElement(tag), atributos)
    document.head.appendChild(el)
  }
  return el
}

function ponerMeta(attr, key, content) {
  const el = etiqueta(`meta[${attr}="${key}"]`, 'meta')
  el.setAttribute(attr, key)
  el.setAttribute('content', content)
}

/** Escribe un bloque de datos estructurados o, sin datos, lo quita. */
function ponerJsonLd(id, datos) {
  if (!datos) return document.getElementById(id)?.remove()
  etiqueta(`#${id}`, 'script', { id, type: 'application/ld+json' }).textContent = JSON.stringify(datos)
}

/** Enlaces a la misma página en los otros idiomas (hreflang). */
function ponerAlternos(path) {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
  if (!path) return
  const alternos = [...LANGS.map((l) => [l, localizePath(path, l)]), ['x-default', path]]
  for (const [hreflang, ruta] of alternos) {
    const href = `${SITE_URL}${ruta}`
    document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'alternate', hreflang, href }))
  }
}

/**
 * Al generar el HTML en la compilación no hay `document`: cada página deja aquí
 * sus datos de cabecera y scripts/prerender.mjs los escribe en el HTML.
 */
export const HeadCollector = createContext(null)

/** Título, descripción, tarjeta para compartir, idiomas y datos estructurados de cada página. */
export default function Seo({ title, description, path = '/', withMenuJsonLd = false, withFaqJsonLd = false }) {
  const pageLang = useLang()
  // Las páginas legales solo están en castellano: no tienen versión en otros idiomas.
  const soloEs = esSoloEs(path)
  const lang = soloEs ? 'es' : pageLang

  const collector = useContext(HeadCollector)
  if (collector)
    Object.assign(collector, { title, description, basePath: path, lang, soloEs, withMenuJsonLd, withFaqJsonLd })

  useEffect(() => {
    const url = `${SITE_URL}${localizePath(path, lang)}`
    document.title = title
    document.documentElement.lang = lang
    document.documentElement.dir = dirOf(lang)

    ponerMeta('name', 'description', description)
    ponerMeta('property', 'og:type', 'website')
    ponerMeta('property', 'og:site_name', site.name)
    ponerMeta('property', 'og:locale', OG_LOCALE[lang])
    ponerMeta('property', 'og:title', title)
    ponerMeta('property', 'og:description', description)
    ponerMeta('property', 'og:url', url)
    ponerMeta('property', 'og:image', OG_IMAGE)
    ponerMeta('property', 'og:image:width', '1200')
    ponerMeta('property', 'og:image:height', '630')
    ponerMeta('name', 'twitter:card', 'summary_large_image')
    ponerMeta('name', 'twitter:title', title)
    ponerMeta('name', 'twitter:description', description)
    ponerMeta('name', 'twitter:image', OG_IMAGE)
    etiqueta('link[rel="canonical"]', 'link', { rel: 'canonical' }).href = url

    ponerJsonLd('jsonld-restaurant', buildRestaurantJsonLd())
    ponerJsonLd('jsonld-menu', withMenuJsonLd && buildMenuJsonLd(lang))
    ponerJsonLd('jsonld-faq', withFaqJsonLd && buildFaqJsonLd(copyFor(lang).info.faq))
    ponerAlternos(!soloEs && path !== '/404' && path)
  }, [title, description, path, lang, soloEs, withMenuJsonLd, withFaqJsonLd])

  return null
}
