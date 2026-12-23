import { createContext, useContext, useEffect } from 'react'
import { site, mapsHref, SITE_URL } from '../data/site'
import { copyFor, dirOf, esSoloEs, HTML_LOCALE, LANGS, localizePath, menuFor, OG_LOCALE, useLang } from '../i18n'

export { SITE_URL }
export const OG_IMAGE = `${SITE_URL}/og.png`

function upsertMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const DAY_NAMES_SCHEMA = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

/** Solo el horario confirmado: nunca inventar aperturas ni cierres. */
function buildOpeningHours() {
  return site.hours
    .filter((day) => day.confirmed && !day.closed && day.opens && day.closes)
    .map((day) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: DAY_NAMES_SCHEMA[day.key],
      opens: day.opens,
      closes: day.closes === '24:00' ? '00:00' : day.closes,
    }))
}

/** Festivos y días especiales del panel que aún no han pasado (00:00–00:00 = cerrado todo el día). */
function buildSpecialHours() {
  const hoy = new Date().toISOString().slice(0, 10)
  return site.specialDays
    .filter((day) => day.to >= hoy)
    .map((day) => ({
      '@type': 'OpeningHoursSpecification',
      validFrom: day.from,
      validThrough: day.to,
      opens: day.closed ? '00:00' : day.opens,
      closes: day.closed || day.closes === '24:00' ? '00:00' : day.closes,
    }))
}

export function buildRestaurantJsonLd() {
  const hours = buildOpeningHours()
  const especiales = buildSpecialHours()

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${SITE_URL}/#restaurante`,
    name: site.name,
    alternateName: site.shortName,
    description: site.description,
    url: SITE_URL,
    image: [OG_IMAGE],
    logo: `${SITE_URL}/icon-512.png`,
    telephone: `+${site.phone.uri.replace('+', '')}`,
    priceRange: site.priceRange,
    currenciesAccepted: 'EUR',
    servesCuisine: ['Moroccan', 'Halal'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.address.street}, ${site.address.number}`,
      postalCode: site.address.postalCode,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      addressCountry: site.address.countryCode,
    },
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    ...(especiales.length ? { specialOpeningHoursSpecification: especiales } : {}),
    acceptsReservations: true,
    hasMap: mapsHref,
    sameAs: [...site.redes.map((red) => red.enlace), mapsHref],
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: 'Cocina halal', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Apto para familias', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Menú infantil', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Terraza', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Para llevar', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Entrega a domicilio', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Local accesible', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Wi-Fi gratis', value: true },
    ],
    hasMenu: `${SITE_URL}/carta`,
  }
}

export function buildMenuJsonLd(lang = 'es') {
  const nombre = { es: `Carta de ${site.name}`, ca: `Carta d’${site.name}`, ar: 'قائمة طعام مطعم Ambar الحلال' }
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: nombre[lang],
    inLanguage: HTML_LOCALE[lang],
    hasMenuSection: menuFor(lang).map((category) => ({
      '@type': 'MenuSection',
      name: category.name,
      ...(category.note ? { description: category.note } : {}),
      hasMenuItem: category.items.map((item) => ({
        '@type': 'MenuItem',
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        ...(typeof item.price === 'number'
          ? {
              offers: {
                '@type': 'Offer',
                price: item.price.toFixed(2),
                priceCurrency: 'EUR',
              },
            }
          : {}),
      })),
    })),
  }
}

export function buildFaqJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/**
 * Al generar el HTML en la compilación no hay `document`: cada página deja aquí
 * sus datos de cabecera y el script de prerender los escribe en el HTML.
 */
export const HeadCollector = createContext(null)

export default function Seo({
  title,
  description,
  path = '/',
  image = OG_IMAGE,
  withMenuJsonLd = false,
  withFaqJsonLd = false,
}) {
  const lang = useLang()
  // Las páginas solo en castellano (legales) no tienen versión en otros idiomas.
  const soloEs = esSoloEs(path)
  const pathLang = soloEs ? path : localizePath(path, lang)
  const collector = useContext(HeadCollector)
  if (collector)
    Object.assign(collector, { title, description, path: pathLang, basePath: path, lang, soloEs, image, withMenuJsonLd, withFaqJsonLd })

  useEffect(() => {
    document.title = title
    document.documentElement.lang = soloEs ? 'es' : lang
    document.documentElement.dir = soloEs ? 'ltr' : dirOf(lang)
    const full = `${SITE_URL}${pathLang}`

    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:url', full)
    upsertMeta('property', 'og:image', image)
    upsertMeta('property', 'og:image:width', '1200')
    upsertMeta('property', 'og:image:height', '630')
    upsertMeta('property', 'og:locale', OG_LOCALE[soloEs ? 'es' : lang])
    upsertMeta('property', 'og:site_name', site.name)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', image)

    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', full)

    const restaurantId = 'jsonld-restaurant'
    let script = document.getElementById(restaurantId)
    if (!script) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.id = restaurantId
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(buildRestaurantJsonLd())

    const menuId = 'jsonld-menu'
    let menuScript = document.getElementById(menuId)
    if (withMenuJsonLd) {
      if (!menuScript) {
        menuScript = document.createElement('script')
        menuScript.type = 'application/ld+json'
        menuScript.id = menuId
        document.head.appendChild(menuScript)
      }
      menuScript.textContent = JSON.stringify(buildMenuJsonLd(lang))
    } else if (menuScript) {
      menuScript.remove()
    }

    const faqId = 'jsonld-faq'
    let faqScript = document.getElementById(faqId)
    if (withFaqJsonLd) {
      if (!faqScript) {
        faqScript = document.createElement('script')
        faqScript.type = 'application/ld+json'
        faqScript.id = faqId
        document.head.appendChild(faqScript)
      }
      faqScript.textContent = JSON.stringify(buildFaqJsonLd(copyFor(lang).info.faq))
    } else if (faqScript) {
      faqScript.remove()
    }

    // Enlaces alternos entre idiomas (hreflang), salvo en las páginas solo en castellano.
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
    if (!soloEs && path !== '/404') {
      const alternos = [
        ...LANGS.map((l) => [l, localizePath(path, l)]),
        ['x-default', localizePath(path, 'es')],
      ]
      for (const [hreflang, ruta] of alternos) {
        const el = document.createElement('link')
        el.rel = 'alternate'
        el.hreflang = hreflang
        el.href = `${SITE_URL}${ruta}`
        document.head.appendChild(el)
      }
    }
  }, [title, description, path, pathLang, lang, soloEs, image, withMenuJsonLd, withFaqJsonLd])

  return null
}
