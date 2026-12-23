import { site, type DayKey, type SpecialDay } from '../data/site'
import { LOCALE_FECHAS } from './resumen-horario'

/** Días en el orden de la semana española (lunes primero). */
export const WEEK: DayKey[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

const WEEKDAY_TO_KEY: Record<string, DayKey> = {
  Mon: 'monday',
  Tue: 'tuesday',
  Wed: 'wednesday',
  Thu: 'thursday',
  Fri: 'friday',
  Sat: 'saturday',
  Sun: 'sunday',
}

export interface MadridNow {
  dayKey: DayKey
  minutes: number
  dayLabel: string
  /** Fecha de hoy en Madrid, AAAA-MM-DD. */
  ymd: string
}

const DAY_NAMES_CA: Record<DayKey, string> = {
  monday: 'dilluns',
  tuesday: 'dimarts',
  wednesday: 'dimecres',
  thursday: 'dijous',
  friday: 'divendres',
  saturday: 'dissabte',
  sunday: 'diumenge',
}

const DAY_NAMES_AR: Record<DayKey, string> = {
  monday: 'الاثنين',
  tuesday: 'الثلاثاء',
  wednesday: 'الأربعاء',
  thursday: 'الخميس',
  friday: 'الجمعة',
  saturday: 'السبت',
  sunday: 'الأحد',
}

const DAY_NAMES: Record<DayKey, string> = {
  monday: 'lunes',
  tuesday: 'martes',
  wednesday: 'miércoles',
  thursday: 'jueves',
  friday: 'viernes',
  saturday: 'sábado',
  sunday: 'domingo',
}

/** Hora actual en Europe/Madrid, independiente de la zona del visitante. */
export function getMadridNow(date: Date = new Date()): MadridNow {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: site.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value

  const weekday = get('weekday') ?? 'Mon'
  const rawHour = Number(get('hour') ?? '0')
  const minute = Number(get('minute') ?? '0')
  const hour = rawHour === 24 ? 0 : rawHour
  const dayKey = WEEKDAY_TO_KEY[weekday] ?? 'monday'
  const ymd = `${get('year')}-${get('month')}-${get('day')}`

  return { dayKey, minutes: hour * 60 + minute, dayLabel: DAY_NAMES[dayKey], ymd }
}

/** «2026-12-25» + n días, sin líos con el horario de verano. */
export function addDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

/** Día de la semana de una fecha AAAA-MM-DD. */
export function dayKeyOf(ymd: string): DayKey {
  const [y, m, d] = ymd.split('-').map(Number)
  return WEEK[(new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7]
}

/** "09:00" → "9:00". */
export function prettyTime(time?: string): string {
  if (!time) return ''
  const [h, m] = time.split(':')
  return `${Number(h)}:${m}`
}

export function toMinutes(time?: string): number | null {
  if (!time) return null
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export interface DayPlan {
  closed: boolean
  opens?: string
  closes?: string
  /** El festivo o día especial que manda ese día, si lo hay. */
  special?: SpecialDay
}

/** Lo que abre un día concreto: primero los días especiales del panel, luego el horario de la semana. */
export function scheduleFor(ymd: string): DayPlan {
  const special = site.specialDays.find((s) => s.from <= ymd && ymd <= s.to)
  if (special) {
    if (special.closed || !special.opens || !special.closes) return { closed: true, special }
    return { closed: false, opens: special.opens, closes: special.closes, special }
  }
  const day = site.hours.find((d) => d.key === dayKeyOf(ymd))
  if (!day || day.closed || !day.confirmed || !day.opens || !day.closes) return { closed: true }
  return { closed: false, opens: day.opens, closes: day.closes }
}

/** Días especiales de hoy en adelante, hasta dentro de `days` días. */
export function upcomingSpecialDays(date: Date = new Date(), days = 30): SpecialDay[] {
  const today = getMadridNow(date).ymd
  const end = addDays(today, days)
  return site.specialDays.filter((s) => s.to >= today && s.from <= end).sort((a, b) => a.from.localeCompare(b.from))
}

export interface OpenState {
  open: boolean
  /** Texto corto: «Abierto ahora, cierra a las 24:00». */
  label: string
}

/** «el 7 de enero» / «el 7 de gener» / «7 يناير». */
function fechaCorta(ymd: string, lang: 'es' | 'ca' | 'ar'): string {
  return new Intl.DateTimeFormat(LOCALE_FECHAS[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(`${ymd}T12:00:00Z`),
  )
}

/**
 * Estado en vivo según el horario de site.ts y los días especiales del panel.
 * Devuelve null si el horario no está confirmado: entonces la web no anuncia
 * «abierto ahora».
 */
export function getOpenState(date: Date = new Date(), lang: 'es' | 'ca' | 'ar' = 'es'): OpenState | null {
  const ca = lang === 'ca'
  const ar = lang === 'ar'
  if (!site.scheduleConfirmed) return null
  const now = getMadridNow(date)
  const today = scheduleFor(now.ymd)
  const opens = toMinutes(today.opens)
  const closes = toMinutes(today.closes)

  if (!today.closed && opens !== null && closes !== null) {
    if (now.minutes >= opens && now.minutes < closes) {
      return { open: true, label: ar
          ? `مفتوح الآن، نغلق في ${prettyTime(today.closes)}`
          : ca
          ? `Obert ara, tanca a les ${prettyTime(today.closes)}`
          : `Abierto ahora, cierra a las ${prettyTime(today.closes)}` }
    }
    if (now.minutes < opens) {
      return { open: false, label: ar
          ? `مغلق، نفتح اليوم في ${prettyTime(today.opens)}`
          : ca
          ? `Tancat, obre avui a les ${prettyTime(today.opens)}`
          : `Cerrado, abre hoy a las ${prettyTime(today.opens)}` }
    }
  }

  // Si hoy cierra por un festivo del panel, se dice el motivo.
  const special = today.special
  const motivo = special && today.closed ? special.reason?.[lang] || special.reason?.es : undefined
  const cerrado = motivo
    ? ar
      ? `مغلق اليوم (${motivo})`
      : ca
      ? `Tancat avui (${motivo})`
      : `Cerrado hoy (${motivo})`
    : ar
    ? 'مغلق'
    : ca
    ? 'Tancat'
    : 'Cerrado'

  for (let step = 1; step <= 90; step++) {
    const ymd = addDays(now.ymd, step)
    const plan = scheduleFor(ymd)
    if (plan.closed || !plan.opens) continue
    const key = dayKeyOf(ymd)
    if (ar) {
      const mata = step === 1 ? 'غدًا' : step < 7 ? `يوم ${DAY_NAMES_AR[key]}` : `يوم ${fechaCorta(ymd, 'ar')}`
      return { open: false, label: `${cerrado}، نفتح ${mata} في ${prettyTime(plan.opens)}` }
    }
    if (ca) {
      const quan = step === 1 ? 'demà' : step < 7 ? `el ${DAY_NAMES_CA[key]}` : `el ${fechaCorta(ymd, 'ca')}`
      return { open: false, label: `${cerrado}, obre ${quan} a les ${prettyTime(plan.opens)}` }
    }
    const when = step === 1 ? 'mañana' : step < 7 ? `el ${DAY_NAMES[key]}` : `el ${fechaCorta(ymd, 'es')}`
    return { open: false, label: `${cerrado}, abre ${when} a las ${prettyTime(plan.opens)}` }
  }
  return null
}
