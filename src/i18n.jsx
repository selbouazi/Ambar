import { createContext, useContext } from 'react'
import { copy as copyEs } from './data/copy'
import { copyCa, hoursSummaryCa } from './data/copy.ca'
import { copyAr, hoursSummaryAr } from './data/copy.ar'
import { uiAr } from './data/ui.ar'
import { menu as menuEs, starDishes as starDishesEs } from './data/menu'
import { menuCa, starDishesCa } from './data/menu.ca'
import { menuAr, starDishesAr } from './data/menu.ar'
import { hoursSummary as hoursSummaryEs, site } from './data/site'
import { mesYAno } from './lib/resumen-horario'

/**
 * Idiomas de la web. El idioma lo decide la ruta: castellano en `/`, catalán
 * en `/ca` y árabe en `/ar` (cada uno con su HTML generado en la compilación).
 * Nada de localStorage ni del idioma del navegador.
 */
export const LANGS = ['es', 'ca', 'ar']

/** El árabe se lee de derecha a izquierda. */
export const dirOf = (lang) => (lang === 'ar' ? 'rtl' : 'ltr')

/** Códigos de idioma para Open Graph y para JSON-LD. */
export const OG_LOCALE = { es: 'es_ES', ca: 'ca_ES', ar: 'ar_AR' }
export const HTML_LOCALE = { es: 'es-ES', ca: 'ca-ES', ar: 'ar' }

export const LangContext = createContext('es')

export const useLang = () => useContext(LangContext)

/** Idioma de una ruta: `/ca/...` es catalán, `/ar/...` árabe y el resto castellano. */
export const langOf = (pathname) =>
  LANGS.find((l) => l !== 'es' && (pathname === `/${l}` || pathname.startsWith(`/${l}/`))) ?? 'es'

/** Ruta sin el prefijo de idioma: `/ca/carta` → `/carta`. */
export const stripLang = (pathname) => (langOf(pathname) === 'es' ? pathname : pathname.slice(3) || '/')

/** Las páginas legales solo existen en castellano. */
const SOLO_ES = ['/aviso-legal', '/politica-de-cookies']
export const esSoloEs = (path) => SOLO_ES.some((p) => path.startsWith(p))

/** Ruta interna en un idioma: `/carta` → `/ca/carta`, `/#reservar` → `/ca#reservar`. */
export function localizePath(path, lang) {
  if (lang === 'es' || !path.startsWith('/')) return path
  if (esSoloEs(path)) return path
  if (path === '/') return `/${lang}`
  if (path.startsWith('/#')) return `/${lang}${path.slice(1)}`
  return `/${lang}${path}`
}

/**
 * `t('Llamar', 'Trucar')`: el texto del idioma de la página. El árabe se busca
 * por el original en castellano en `data/ui.ar.ts`.
 */
export function useT() {
  const lang = useLang()
  return (es, ca) => {
    if (lang === 'ar') return uiAr[es] ?? es
    return lang === 'ca' && ca != null ? ca : es
  }
}

export function usePath() {
  const lang = useLang()
  return (path) => localizePath(path, lang)
}

const COPY = { es: copyEs, ca: copyCa, ar: copyAr }
const MENU = { es: menuEs, ca: menuCa, ar: menuAr }
const STAR_DISHES = { es: starDishesEs, ca: starDishesCa, ar: starDishesAr }

export const copyFor = (lang) => COPY[lang] ?? copyEs
export const useCopy = () => copyFor(useLang())

export const menuFor = (lang) => MENU[lang] ?? menuEs
export const useMenu = () => menuFor(useLang())
export const useStarDishes = () => STAR_DISHES[useLang()] ?? starDishesEs

/** Texto alternativo de una foto de photo-specs.json. */
export const altFor = (spec, lang) => ({ ca: spec?.altCa, ar: spec?.altAr })[lang] ?? spec?.alt

/** Textos de site.ts que cambian con el idioma (los datos no cambian). */
const SITE_CA = {
  hoursSummary: hoursSummaryCa,
  dateLabel: mesYAno(site.rating.date, 'ca'),
  parkingNote: 'Aparcament gratuït al carrer. A l’hora punta pot costar trobar plaça.',
  familyFacts: [
    'Local tranquil i climatitzat, amb música suau.',
    'Ideal per a famílies i grups; hi ha menú infantil.',
    'Terrassa, servei a taula i servei de barra.',
    'Wi-Fi gratuït i pagament amb targeta o mòbil (NFC).',
    'Accés, lavabo i aparcament adaptats.',
    'Dinars i sopars.',
  ],
  dayLabels: {
    monday: 'Dilluns',
    tuesday: 'Dimarts',
    wednesday: 'Dimecres',
    thursday: 'Dijous',
    friday: 'Divendres',
    saturday: 'Dissabte',
    sunday: 'Diumenge',
  },
}

const SITE_AR = {
  hoursSummary: hoursSummaryAr,
  dateLabel: mesYAno(site.rating.date, 'ar'),
  parkingNote: 'موقف مجاني في الشارع. قد يصعب إيجاد مكان في ساعات الذروة.',
  familyFacts: [
    'مكان هادئ ومكيّف، مع موسيقى خافتة.',
    'مثالي للعائلات والمجموعات؛ لدينا قائمة للأطفال.',
    'تراس، وخدمة على الطاولة وعند البار.',
    'واي فاي مجاني والدفع بالبطاقة أو بالهاتف (NFC).',
    'المدخل ودورة المياه وموقف السيارات مهيّأة.',
    'وجبات غداء وعشاء.',
  ],
  dayLabels: {
    monday: 'الاثنين',
    tuesday: 'الثلاثاء',
    wednesday: 'الأربعاء',
    thursday: 'الخميس',
    friday: 'الجمعة',
    saturday: 'السبت',
    sunday: 'الأحد',
  },
}

export function useSiteText() {
  const lang = useLang()
  if (lang === 'ca') return SITE_CA
  if (lang === 'ar') return SITE_AR
  return {
    hoursSummary: hoursSummaryEs,
    dateLabel: site.rating.dateLabel,
    parkingNote: site.parking.note,
    familyFacts: site.familyFacts,
    dayLabels: Object.fromEntries(site.hours.map((d) => [d.key, d.label])),
  }
}
