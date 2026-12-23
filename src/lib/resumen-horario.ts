/**
 * Textos del horario a partir de los datos (src/data/local.json), en los tres
 * idiomas. Cuando el dueño cambia el horario en el panel, todos los textos de
 * la web («Martes a domingo, de 12:30 a 24:00. Lunes cerrado.») cambian solos.
 */
import type { DayKey } from '../data/site'

export type Lang = 'es' | 'ca' | 'ar'

export interface DaySchedule {
  key: DayKey
  closed: boolean
  opens?: string
  closes?: string
}

/** Un festivo, unas vacaciones o un día con otro horario. Fechas AAAA-MM-DD. */
export interface SpecialDay {
  from: string
  /** Último día, incluido. Igual que `from` si es un solo día. */
  to: string
  closed: boolean
  opens?: string
  closes?: string
  /** Motivo («Navidad»), en castellano y, si está, en catalán y árabe. */
  reason?: Partial<Record<Lang, string>>
}

const NOMBRES: Record<Lang, string[]> = {
  es: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
  ca: ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'],
  ar: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
}

/** «ar-MA»: meses como se dicen en Marruecos y cifras 1, 2, 3. */
export const LOCALE_FECHAS: Record<Lang, string> = { es: 'es-ES', ca: 'ca-ES', ar: 'ar-MA' }

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** «09:00» → «9:00» (en catalán, «9.00»). */
export function hora(time: string | undefined, lang: Lang = 'es'): string {
  if (!time) return ''
  const [h, m] = time.split(':')
  return `${Number(h)}${lang === 'ca' ? '.' : ':'}${m}`
}

/** «de 12:30 a 24:00» en cada idioma. */
export function franja(opens: string | undefined, closes: string | undefined, lang: Lang = 'es'): string {
  if (lang === 'ar') return `من ${hora(opens, lang)} إلى ${hora(closes, lang)}`
  if (lang === 'ca') return `de ${hora(opens, lang)} a ${hora(closes, lang)} h`
  return `de ${hora(opens, lang)} a ${hora(closes, lang)}`
}

function lista(items: string[], lang: Lang): string {
  if (items.length < 2) return items.join('')
  const y = lang === 'ar' ? ' و' : lang === 'ca' ? ' i ' : ' y '
  return `${items.slice(0, -1).join(lang === 'ar' ? '، ' : ', ')}${y}${items[items.length - 1]}`
}

const igual = (a: DaySchedule, b: DaySchedule) =>
  a.closed === b.closed && (a.closed || (a.opens === b.opens && a.closes === b.closes))

/** Días seguidos con el mismo horario. */
function tramos(dias: DaySchedule[]) {
  const out: { desde: number; hasta: number; dia: DaySchedule }[] = []
  dias.forEach((dia, i) => {
    const ultimo = out[out.length - 1]
    if (ultimo && igual(ultimo.dia, dia)) ultimo.hasta = i
    else out.push({ desde: i, hasta: i, dia })
  })
  return out
}

function rango(desde: number, hasta: number, lang: Lang): string {
  const n = NOMBRES[lang]
  if (desde === hasta) return lang === 'ar' ? `يوم ${n[desde]}` : n[desde]
  if (hasta === desde + 1) {
    return lang === 'ar' ? `يومي ${n[desde]} و${n[hasta]}` : lista([n[desde], n[hasta]], lang)
  }
  if (lang === 'ar') return `من ${n[desde]} إلى ${n[hasta]}`
  if (lang === 'ca') return `de ${n[desde]} a ${n[hasta]}`
  return `${n[desde]} a ${n[hasta]}`
}

/**
 * «Martes a domingo, de 12:30 a 24:00. Lunes cerrado.» Primero los días que
 * abre, en el orden de la semana, y al final los que cierra.
 */
export function resumenHorario(dias: DaySchedule[], lang: Lang = 'es'): string {
  const abiertos = tramos(dias).filter((t) => !t.dia.closed)
  const cerrados = dias.flatMap((d, i) => (d.closed ? [NOMBRES[lang][i]] : []))
  if (!abiertos.length) return { es: 'Cerrado de momento.', ca: 'Tancat de moment.', ar: 'مغلق حاليًا.' }[lang]

  const frases = abiertos.map((t) => {
    const r = rango(t.desde, t.hasta, lang)
    const f = franja(t.dia.opens, t.dia.closes, lang)
    return lang === 'ar' ? `${r}، ${f}.` : `${mayus(r)}, ${f}.`
  })
  if (cerrados.length === 1) {
    frases.push(
      lang === 'ar' ? `مغلق يوم ${cerrados[0]}.` : `${mayus(cerrados[0])} ${lang === 'ca' ? 'tancat' : 'cerrado'}.`,
    )
  } else if (cerrados.length > 1) {
    frases.push(
      lang === 'ar'
        ? `مغلق أيام ${lista(cerrados, lang)}.`
        : `${lang === 'ca' ? 'Tancat' : 'Cerrado'} ${lista(cerrados, lang)}.`,
    )
  }
  return frases.join(' ')
}

const fecha = (ymd: string) => new Date(`${ymd}T12:00:00Z`)

/** «25 de diciembre: cerrado (Navidad).» o «31 de diciembre: de 12:30 a 18:00.» */
export function textoDiaEspecial(d: SpecialDay, lang: Lang = 'es'): string {
  const fmt = new Intl.DateTimeFormat(LOCALE_FECHAS[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const cuando = d.from === d.to ? fmt.format(fecha(d.from)) : fmt.formatRange(fecha(d.from), fecha(d.to))
  const que = d.closed ? { es: 'cerrado', ca: 'tancat', ar: 'مغلق' }[lang] : franja(d.opens, d.closes, lang)
  const motivo = d.reason?.[lang] || d.reason?.es
  return `${lang === 'ar' ? cuando : mayus(cuando)}: ${que}${motivo ? ` (${motivo})` : ''}.`
}

/** «noviembre de 2026» en cada idioma. */
export function mesYAno(ymd: string, lang: Lang = 'es'): string {
  // En árabe, el mes como lo ha dicho siempre la web («نوفمبر 2026»), con cifras 1, 2, 3.
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : LOCALE_FECHAS[lang]
  const texto = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(fecha(ymd))
  // En catalán Intl pone «novembre del 2026»; la web siempre ha dicho «novembre de 2026».
  return lang === 'ca' ? texto.replace(' del ', ' de ') : texto
}
