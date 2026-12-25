/**
 * Textos del horario, sacados de los datos y en los tres idiomas. Cuando el
 * dueño cambia el horario en el panel, todas las frases de la web («Martes a
 * domingo, de 12:30 a 24:00. Lunes cerrado.») cambian solas.
 */
export type Lang = 'es' | 'ca' | 'ar'

export type DayKey = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

/** La semana, empezando por el lunes. */
export const WEEK: DayKey[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

/** Horario de un día de la semana. Horas en HH:MM; «24:00» es medianoche. */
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

export const nombreDia = (key: DayKey, lang: Lang = 'es') => NOMBRES[lang][WEEK.indexOf(key)]

/** «ar-MA»: meses como se dicen en Marruecos y cifras 1, 2, 3. */
export const LOCALE_FECHAS: Record<Lang, string> = { es: 'es-ES', ca: 'ca-ES', ar: 'ar-MA' }

export const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** «09:00» → «9:00» (en catalán, «9.00»). */
function hora(time: string | undefined, lang: Lang): string {
  if (!time) return ''
  const [h, m] = time.split(':')
  return `${Number(h)}${lang === 'ca' ? '.' : ':'}${m}`
}

/** «de 12:30 a 24:00» en cada idioma. */
function franja(opens: string | undefined, closes: string | undefined, lang: Lang): string {
  const de = hora(opens, lang)
  const a = hora(closes, lang)
  return { es: `de ${de} a ${a}`, ca: `de ${de} a ${a} h`, ar: `من ${de} إلى ${a}` }[lang]
}

/** «lunes, martes y jueves». */
function lista(items: string[], lang: Lang): string {
  if (items.length < 2) return items.join('')
  const [coma, y] = { es: [', ', ' y '], ca: [', ', ' i '], ar: ['، ', ' و'] }[lang]
  return `${items.slice(0, -1).join(coma)}${y}${items[items.length - 1]}`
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

/** «martes a domingo», «sábado y domingo» o «viernes». */
function rango(desde: number, hasta: number, lang: Lang): string {
  const primero = NOMBRES[lang][desde]
  const ultimo = NOMBRES[lang][hasta]
  if (desde === hasta) return lang === 'ar' ? `يوم ${primero}` : primero
  if (hasta === desde + 1) return lang === 'ar' ? `يومي ${primero} و${ultimo}` : lista([primero, ultimo], lang)
  return {
    es: `${primero} a ${ultimo}`,
    ca: `de ${primero} a ${ultimo}`,
    ar: `من ${primero} إلى ${ultimo}`,
  }[lang]
}

/**
 * «Martes a domingo, de 12:30 a 24:00. Lunes cerrado.» Primero los días que
 * abre, en el orden de la semana, y al final los que cierra.
 */
export function resumenHorario(dias: DaySchedule[], lang: Lang = 'es'): string {
  const abiertos = tramos(dias).filter((t) => !t.dia.closed)
  if (!abiertos.length) return { es: 'Cerrado de momento.', ca: 'Tancat de moment.', ar: 'مغلق حاليًا.' }[lang]

  const frases = abiertos.map((t) => {
    const cuando = rango(t.desde, t.hasta, lang)
    return `${mayus(cuando)}${lang === 'ar' ? '،' : ','} ${franja(t.dia.opens, t.dia.closes, lang)}.`
  })

  const cerrados = dias.flatMap((d, i) => (d.closed ? [NOMBRES[lang][i]] : []))
  if (cerrados.length) {
    const cuales = lista(cerrados, lang)
    const uno = cerrados.length === 1
    frases.push(
      {
        es: uno ? `${mayus(cuales)} cerrado.` : `Cerrado ${cuales}.`,
        ca: uno ? `${mayus(cuales)} tancat.` : `Tancat ${cuales}.`,
        ar: uno ? `مغلق يوم ${cuales}.` : `مغلق أيام ${cuales}.`,
      }[lang],
    )
  }
  return frases.join(' ')
}

const fecha = (ymd: string) => new Date(`${ymd}T12:00:00Z`)

const formatoFecha = (lang: Lang) =>
  new Intl.DateTimeFormat(LOCALE_FECHAS[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' })

/** «7 de enero», «7 de gener», «7 يناير». */
export const fechaCorta = (ymd: string, lang: Lang = 'es') => formatoFecha(lang).format(fecha(ymd))

/** «25 de diciembre: cerrado (Navidad).» o «31 de diciembre: de 12:30 a 18:00.» */
export function textoDiaEspecial(dia: SpecialDay, lang: Lang = 'es'): string {
  const cuando =
    dia.from === dia.to ? fechaCorta(dia.from, lang) : formatoFecha(lang).formatRange(fecha(dia.from), fecha(dia.to))
  const que = dia.closed ? { es: 'cerrado', ca: 'tancat', ar: 'مغلق' }[lang] : franja(dia.opens, dia.closes, lang)
  const motivo = dia.reason?.[lang] || dia.reason?.es
  return `${mayus(cuando)}: ${que}${motivo ? ` (${motivo})` : ''}.`
}

/** «noviembre de 2026» en cada idioma. */
export function mesYAno(ymd: string, lang: Lang = 'es'): string {
  // En árabe, el mes como se escribe en árabe estándar («نوفمبر 2026»), con cifras 1, 2, 3.
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : LOCALE_FECHAS[lang]
  const texto = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(fecha(ymd))
  // Intl pone «novembre del 2026»; en la web se escribe «novembre de 2026».
  return lang === 'ca' ? texto.replace(' del ', ' de ') : texto
}
