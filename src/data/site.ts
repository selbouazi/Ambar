/**
 * Los datos del restaurante, en un único sitio: ningún componente repite un
 * teléfono, una dirección o un horario.
 *
 * El horario, los festivos y las redes sociales salen de local.json, que se
 * rellena al compilar con lo que hay en el panel. La nota de Google sale de
 * google.json y, en el navegador, se actualiza en directo (src/lib/google.js).
 */
import local from './local.json'
import google from './google.json'
import { listarRedes } from '../lib/redes.js'
import { WEEK, type DaySchedule, type SpecialDay } from '../lib/resumen-horario'

/** Una red social del local, lista para enlazar. */
export interface Red {
  id: string
  nombre: string
  usuario: string
  /** «@usuario», o el nombre de la red si la página no tiene usuario. */
  etiqueta: string
  enlace: string
}

export interface Review {
  id: string
  author: string
  text: string
}

export interface Business {
  name: string
  shortName: string
  description: string
  address: {
    street: string
    number: string
    postalCode: string
    city: string
    region: string
    countryCode: string
    plusCode: string
    full: string
  }
  addressLines: string[]
  phone: {
    display: string
    uri: string
  }
  /** Copia de la nota de Google, para cuando no llega la de verdad. */
  rating: {
    score: number
    count: number
    /** Día de los datos, AAAA-MM-DD. */
    date: string
  }
  priceRange: string
  orders: {
    /** Reparto a domicilio (Just Eat, Glovo…). null = no se enlaza ninguno. */
    delivery: { platform: string; url: string } | null
    /** WhatsApp de las reservas, en formato internacional sin «+». null = solo por teléfono. */
    whatsapp: string | null
  }
  hours: DaySchedule[]
  /** Festivos, vacaciones y días con otro horario: mandan sobre `hours`. */
  specialDays: SpecialDay[]
  links: {
    maps: string
    mapsEmbed: string
    directions: string
  }
  redes: Red[]
  /** Reseñas de la ficha de Google, para cuando no llegan las de verdad. */
  reviews: Review[]
  /** Frases que más se repiten en el resumen de Google. */
  reviewHighlights: string[]
}

const MAPS_QUERY = encodeURIComponent('Restaurante Halal Ambar, Ctra. de Valls, 70, 43700 El Vendrell')

export const site: Business = {
  name: 'Restaurante Halal Ambar',
  shortName: 'Ambar',
  description:
    'Restaurante halal en El Vendrell: cocina marroquí, parrilla, pescado, platos combinados y cuscús los viernes.',

  address: {
    street: 'Ctra. de Valls',
    number: '70',
    postalCode: '43700',
    city: 'El Vendrell',
    region: 'Tarragona',
    countryCode: 'ES',
    plusCode: '6GFP+R5 El Vendrell',
    full: 'Ctra. de Valls, 70, 43700 El Vendrell, Tarragona, España',
  },
  // \u200e (marca invisible de izquierda a derecha): sin ella, en la página en
  // árabe el código postal saltaría detrás de la ciudad.
  addressLines: ['Ctra. de Valls, 70', '\u200e43700 El Vendrell', 'Tarragona'],

  phone: {
    // Espacios duros: el número no se parte en dos líneas y, en la página en
    // árabe, los grupos de cifras no cambian de orden.
    display: '666\u00a005\u00a055\u00a026',
    uri: '+34666055526',
  },

  rating: { score: google.rating, count: google.count, date: google.date },
  priceRange: '1–10 € por persona',
  orders: { delivery: null, whatsapp: '34666055526' },

  hours: WEEK.map((key) => {
    const { closed, opens, closes }: Omit<DaySchedule, 'key'> = local.hours[key] ?? { closed: true }
    return closed || !opens || !closes ? { key, closed: true } : { key, closed: false, opens, closes }
  }),
  specialDays: (local.specialDays as SpecialDay[])
    .filter((dia) => dia.from)
    .map((dia) => ({ ...dia, to: dia.to >= dia.from ? dia.to : dia.from })),

  links: {
    maps: `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`,
    mapsEmbed: `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed&hl=es`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`,
  },

  redes: listarRedes(local.redes),

  reviews: [
    {
      id: 'fissal',
      author: 'Fissal A.',
      text: 'Buen restaurante con comida halal de la tierra de Marruecos. Me pedí un tagine y estaba muy bueno de 10!! Se nota que manejan muy bien la cocina marroquí.',
    },
    {
      id: 'jordy',
      author: 'Jordy S.',
      text: '¡Buen sitio! … el ambiente es muy tranquilo y muy cómodo para venir a pasar un rato con la familia o amigos, música suave, sillas muy cómodas, ambiente bien iluminado…',
    },
    {
      id: 'ayoub',
      author: 'Ayoub A.',
      text: 'El local es acogedor, está climatizado y resulta perfecto para ir en familia, incluso con niños. El ambiente es tranquilo y agradable, y el trato del personal es muy atento y amable.',
    },
  ],

  reviewHighlights: [
    'Comida muy rica y de buena calidad, los platos son abundantes y muy ricos.',
    'Excelente servicio, muy buena comida y muy buen ambiente.',
    'Los mariscos estaban frescos y bien preparados.',
  ],
}

export const telHref = `tel:${site.phone.uri}`
export const mapsHref = site.links.maps
export const directionsHref = site.links.directions

/** 4.9 → «4,9», como en Google. */
export const notaGoogle = (score: number = site.rating.score) => score.toFixed(1).replace('.', ',')
