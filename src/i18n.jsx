import { createContext, useContext } from 'react'
import { copy as copyEs } from './data/copy'
import { copyCa } from './data/copy.ca'
import { copyAr } from './data/copy.ar'
import { uiAr } from './data/ui.ar'
import { menu as menuEs } from './data/menu'
import { menuCa } from './data/menu.ca'
import { menuAr } from './data/menu.ar'
import { site } from './data/site'
import { mayus, mesYAno, nombreDia, resumenHorario, WEEK } from './lib/resumen-horario'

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

export function usePath() {
  const lang = useLang()
  return (path) => localizePath(path, lang)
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

const COPY = { es: copyEs, ca: copyCa, ar: copyAr }
const MENU = { es: menuEs, ca: menuCa, ar: menuAr }

export const copyFor = (lang) => COPY[lang]
export const useCopy = () => copyFor(useLang())

export const menuFor = (lang) => MENU[lang]
export const useMenu = () => menuFor(useLang())

/** Texto alternativo de una foto de photo-specs.json. */
export const altFor = (spec, lang) => ({ ca: spec?.altCa, ar: spec?.altAr })[lang] ?? spec?.alt

/** Textos que se escriben solos a partir de los datos de site.ts. */
const SITE_TEXT = Object.fromEntries(
  LANGS.map((lang) => [
    lang,
    {
      /** «Martes a domingo, de 12:30 a 24:00. Lunes cerrado.» */
      hoursSummary: resumenHorario(site.hours, lang),
      /** Mes de la nota de Google guardada: «noviembre de 2026». */
      dateLabel: mesYAno(site.rating.date, lang),
      dayLabels: Object.fromEntries(WEEK.map((key) => [key, mayus(nombreDia(key, lang))])),
    },
  ]),
)
export const useSiteText = () => SITE_TEXT[useLang()]
