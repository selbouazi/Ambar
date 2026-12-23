/**
 * Fuente única de verdad del negocio.
 * Todo lo que aparece en la web sale de aquí: no repetir teléfonos,
 * direcciones ni horarios por los componentes.
 *
 * Los datos marcados con `pending` deben confirmarse con el titular antes de
 * publicar. No inventar valores para sustituirlos.
 *
 * El horario, los festivos y las redes sociales salen de local.json (lo
 * rellena el panel de Sanity al compilar) y la nota de Google, de google.json
 * (en el navegador se actualiza en directo con /api/resenas).
 */
import local from './local.json'
import google from './google.json'
import { listarRedes } from '../lib/redes.js'
import { mesYAno, resumenHorario, type SpecialDay } from '../lib/resumen-horario'

export type { SpecialDay } from '../lib/resumen-horario'

export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

/** Una red social del local, lista para enlazar. */
export interface Red {
  id: string
  nombre: string
  usuario: string
  /** «@usuario», o el nombre de la red si la página no tiene usuario. */
  etiqueta: string
  enlace: string
}

export interface OpeningDay {
  key: DayKey
  label: string
  closed: boolean
  /** Hora de apertura en formato HH:MM. */
  opens?: string
  /** Hora de cierre en formato HH:MM. "24:00" = medianoche. */
  closes?: string
  /** false = dato todavía no confirmado por el titular. */
  confirmed: boolean
  note?: string
}

export interface Review {
  id: string
  author: string | null
  text: string
  source: 'google'
  sourceLabel: string
  excerpt?: boolean
}

export interface Business {
  name: string
  shortName: string
  tagline: string
  description: string
  address: {
    street: string
    number: string
    postalCode: string
    city: string
    region: string
    country: string
    countryCode: string
    plusCode: string
    full: string
  }
  addressLines: string[]
  phone: {
    display: string
    uri: string
  }
  rating: {
    score: number
    count: number
    /** Día de los datos, AAAA-MM-DD. */
    date: string
    /** Fecha a la que corresponden los datos, visible en la web. */
    dateLabel: string
    source: 'Google'
  }
  priceRange: string
  orders: {
    /** Enlace de reparto (Just Eat, Glovo…). null = todavía no lo ha dado el titular. */
    deliveryUrl: string | null
    deliveryPlatform: string | null
    /** Número de WhatsApp en formato internacional sin «+». */
    whatsapp: string
    /** false = sin confirmar que ese número tenga WhatsApp: no se ofrece el botón. */
    whatsappConfirmed: boolean
  }
  cuisine: string[]
  services: {
    eatIn: boolean
    takeaway: boolean
    delivery: boolean
    contactlessDelivery: boolean
    terrace: boolean
    tableService: boolean
    barService: boolean
    breakfast: boolean
    brunch: boolean
    lunch: boolean
    dinner: boolean
    wifi: boolean
    toilets: boolean
    accessible: boolean
    parking: boolean
    goodForFamilies: boolean
    kidsMenu: boolean
    card: boolean
    nfc: boolean
  }
  hours: OpeningDay[]
  /** false = horario incompleto; la web no anuncia «abierto ahora». */
  scheduleConfirmed: boolean
  /** Festivos, vacaciones y días con otro horario: mandan sobre `hours`. */
  specialDays: SpecialDay[]
  timezone: string
  couscousDay: DayKey
  parking: {
    street: boolean
    free: boolean
    note: string
  }
  links: {
    maps: string
    mapsEmbed: string
    directions: string
  }
  /** Redes sociales que hay puestas en el panel, con su dirección. */
  redes: Red[]
  /** Hechos respaldados por la ficha de Google y las reseñas reales. */
  familyFacts: string[]
  reviews: Review[]
  /** Frases que más se repiten en el resumen de Google. */
  reviewHighlights: string[]
}

const ADDRESS = {
  street: 'Ctra. de Valls',
  number: '70',
  postalCode: '43700',
  city: 'El Vendrell',
  region: 'Tarragona',
  country: 'España',
  countryCode: 'ES',
  plusCode: '6GFP+R5 El Vendrell',
  full: 'Ctra. de Valls, 70, 43700 El Vendrell, Tarragona, España',
} as const

const MAPS_QUERY = encodeURIComponent(
  'Restaurante Halal Ambar, Ctra. de Valls, 70, 43700 El Vendrell',
)

const WEEK_KEYS: DayKey[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const DAY_LABELS: Record<DayKey, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo',
}

export const site: Business = {
  name: 'Restaurante Halal Ambar',
  shortName: 'Ambar',
  tagline: 'Cocina marroquí halal en El Vendrell',
  description:
    'Restaurante halal en El Vendrell: cocina marroquí, parrilla, pescado, platos combinados y cuscús los viernes.',

  address: { ...ADDRESS },
  // \u200e (marca invisible de izquierda a derecha): sin ella, en la página en
  // árabe el código postal saltaría detrás de la ciudad.
  addressLines: ['Ctra. de Valls, 70', '\u200e43700 El Vendrell', 'Tarragona'],

  phone: {
    // Espacios duros: el número no se parte en dos líneas y, en la página en
    // árabe, los grupos de cifras no cambian de orden.
    display: '666\u00a005\u00a055\u00a026',
    uri: '+34666055526',
  },

  // Copia de la ficha de Google; en el navegador se actualiza en directo.
  rating: {
    score: google.rating,
    count: google.count,
    date: google.date,
    dateLabel: mesYAno(google.date, 'es'),
    source: 'Google',
  },

  priceRange: '1–10 € por persona',
  orders: {
    // PENDIENTE: enlace de la plataforma de reparto que use el local (si usa alguna).
    deliveryUrl: null,
    deliveryPlatform: null,
    // Comprobar que el 666 05 55 26 recibe WhatsApp; con false, la reserva solo ofrece llamar.
    whatsapp: '34666055526',
    whatsappConfirmed: true,
  },
  cuisine: ['Cocina marroquí', 'Halal'],

  services: {
    eatIn: true,
    takeaway: true,
    delivery: true,
    contactlessDelivery: true,
    terrace: true,
    tableService: true,
    barService: true,
    breakfast: false,
    brunch: false,
    lunch: true,
    dinner: true,
    wifi: true,
    toilets: true,
    accessible: true,
    parking: true,
    goodForFamilies: true,
    kidsMenu: true,
    card: true,
    nfc: true,
  },

  // El horario sale de local.json, que rellena el panel (Sanity) al compilar.
  hours: WEEK_KEYS.map((key) => {
    const day: { closed: boolean; opens?: string; closes?: string } = local.hours[key] ?? { closed: true }
    const closed = day.closed || !day.opens || !day.closes
    return {
      key,
      label: DAY_LABELS[key],
      closed,
      ...(closed ? {} : { opens: day.opens, closes: day.closes }),
      confirmed: true,
      note: closed ? 'Cerrado' : `${day.opens}–${day.closes}`,
    }
  }),
  scheduleConfirmed: true,
  specialDays: (local.specialDays as SpecialDay[])
    .filter((d) => d.from)
    .map((d) => ({ ...d, to: d.to && d.to >= d.from ? d.to : d.from })),

  timezone: 'Europe/Madrid',
  couscousDay: 'friday',

  parking: {
    street: true,
    free: true,
    note: 'Aparcamiento gratuito en la calle. En horas punta puede costar encontrar plaza.',
  },

  links: {
    maps: `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`,
    mapsEmbed: `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed&hl=es`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${MAPS_QUERY}`,
  },

  // Salen de local.json, que rellena el panel (Sanity) al compilar.
  redes: listarRedes(local.redes),

  familyFacts: [
    'Local tranquilo y climatizado, con música suave.',
    'Ideal para familias y grupos; hay menú infantil.',
    'Terraza, servicio en mesa y servicio de barra.',
    'Wi-Fi gratis y pago con tarjeta o móvil (NFC).',
    'Acceso, aseo y aparcamiento adaptados.',
    'Comidas y cenas.',
  ],

  reviews: [
    {
      id: 'fissal',
      author: 'Fissal A.',
      text: 'Buen restaurante con comida halal de la tierra de Marruecos. Me pedí un tagine y estaba muy bueno de 10!! Se nota que manejan muy bien la cocina marroquí.',
      source: 'google',
      sourceLabel: 'Reseña de Google',
    },
    {
      id: 'jordy',
      author: 'Jordy S.',
      text: '¡Buen sitio! … el ambiente es muy tranquilo y muy cómodo para venir a pasar un rato con la familia o amigos, música suave, sillas muy cómodas, ambiente bien iluminado…',
      source: 'google',
      sourceLabel: 'Reseña de Google',
      excerpt: true,
    },
    {
      id: 'ayoub',
      author: 'Ayoub A.',
      text: 'El local es acogedor, está climatizado y resulta perfecto para ir en familia, incluso con niños. El ambiente es tranquilo y agradable, y el trato del personal es muy atento y amable.',
      source: 'google',
      sourceLabel: 'Reseña de Google',
    },
  ],

  reviewHighlights: [
    'Comida muy rica y de buena calidad, los platos son abundantes y muy ricos.',
    'Excelente servicio, muy buena comida y muy buen ambiente.',
    'Los mariscos estaban frescos y bien preparados.',
  ],
}

export { SITE_URL } from './direccion'

export const telHref = `tel:${site.phone.uri}`
export const mapsHref = site.links.maps
export const directionsHref = site.links.directions

/** «Martes a domingo, de 12:30 a 24:00. Lunes cerrado.», sacado del horario. */
export const hoursSummary = resumenHorario(site.hours, 'es')

/** 4.9 → «4,9», como en Google. */
export const notaGoogle = (score: number = site.rating.score) => score.toFixed(1).replace('.', ',')
