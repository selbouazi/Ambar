import { site, mapsHref } from '../data/site'
import { SITE_URL } from '../data/direccion'
import { HTML_LOCALE, menuFor } from '../i18n'
import { mayus } from './resumen-horario'

/**
 * Datos estructurados para Google (schema.org): el restaurante con su horario,
 * la carta con precios y las preguntas frecuentes.
 */

export const OG_IMAGE = `${SITE_URL}/og.jpg`

/** En schema.org, las 24:00 se escriben 00:00. */
const cierre = (hora) => (hora === '24:00' ? '00:00' : hora)

const horarioSemanal = () =>
  site.hours
    .filter((dia) => !dia.closed)
    .map((dia) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: mayus(dia.key),
      opens: dia.opens,
      closes: cierre(dia.closes),
    }))

/** Festivos y días especiales que aún no han pasado (00:00–00:00 = cerrado todo el día). */
function diasEspeciales() {
  const hoy = new Date().toISOString().slice(0, 10)
  return site.specialDays
    .filter((dia) => dia.to >= hoy)
    .map((dia) => ({
      '@type': 'OpeningHoursSpecification',
      validFrom: dia.from,
      validThrough: dia.to,
      opens: dia.closed ? '00:00' : dia.opens,
      closes: dia.closed ? '00:00' : cierre(dia.closes),
    }))
}

const SERVICIOS = [
  'Cocina halal',
  'Apto para familias',
  'Menú infantil',
  'Terraza',
  'Para llevar',
  'Entrega a domicilio',
  'Local accesible',
  'Wi-Fi gratis',
]

export function buildRestaurantJsonLd() {
  const semana = horarioSemanal()
  const especiales = diasEspeciales()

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
    telephone: site.phone.uri,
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
    ...(semana.length && { openingHoursSpecification: semana }),
    ...(especiales.length && { specialOpeningHoursSpecification: especiales }),
    acceptsReservations: true,
    hasMap: mapsHref,
    sameAs: [...site.redes.map((red) => red.enlace), mapsHref],
    amenityFeature: SERVICIOS.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    hasMenu: `${SITE_URL}/carta`,
  }
}

const NOMBRE_CARTA = {
  es: `Carta de ${site.name}`,
  ca: `Carta d’${site.name}`,
  ar: 'قائمة طعام مطعم Ambar الحلال',
}

export function buildMenuJsonLd(lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: NOMBRE_CARTA[lang],
    inLanguage: HTML_LOCALE[lang],
    hasMenuSection: menuFor(lang).map((category) => ({
      '@type': 'MenuSection',
      name: category.name,
      ...(category.note && { description: category.note }),
      hasMenuItem: category.items.map((item) => ({
        '@type': 'MenuItem',
        name: item.name,
        ...(item.description && { description: item.description }),
        ...(typeof item.price === 'number' && {
          offers: { '@type': 'Offer', price: item.price.toFixed(2), priceCurrency: 'EUR' },
        }),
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
