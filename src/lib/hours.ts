/**
 * El horario en vivo, siempre con la hora de Madrid: qué abre cada día, si
 * está abierto ahora mismo y qué festivos vienen.
 */
import { site } from '../data/site'
import { fechaCorta, nombreDia, WEEK, type DayKey, type Lang, type SpecialDay } from './resumen-horario'

export interface MadridNow {
  /** Fecha de hoy en Madrid, AAAA-MM-DD. */
  ymd: string
  dayKey: DayKey
  /** Minutos desde medianoche. */
  minutes: number
}

/** Hora actual en Madrid, sea cual sea la zona horaria del visitante. */
export function getMadridNow(date: Date = new Date()): MadridNow {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const valor = (type: string) => partes.find((parte) => parte.type === type)?.value ?? '0'

  const ymd = `${valor('year')}-${valor('month')}-${valor('day')}`
  // Algunos navegadores escriben la medianoche como «24».
  const hora = Number(valor('hour')) % 24
  return { ymd, dayKey: dayKeyOf(ymd), minutes: hora * 60 + Number(valor('minute')) }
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
  const plan = special ?? site.hours.find((d) => d.key === dayKeyOf(ymd))
  if (!plan || plan.closed || !plan.opens || !plan.closes) return { closed: true, special }
  return { closed: false, opens: plan.opens, closes: plan.closes, special }
}

/** Días especiales de hoy en adelante, hasta dentro de `days` días. */
export function upcomingSpecialDays(date: Date = new Date(), days = 30): SpecialDay[] {
  const today = getMadridNow(date).ymd
  const end = addDays(today, days)
  return site.specialDays.filter((s) => s.to >= today && s.from <= end).sort((a, b) => a.from.localeCompare(b.from))
}

interface Frases {
  abierto: (hora: string) => string
  abreHoy: (hora: string) => string
  cerrado: string
  cerradoHoy: (motivo: string) => string
  /** «Cerrado, abre mañana a las 12:30». */
  abre: (cerrado: string, cuando: string, hora: string) => string
  manana: string
  /** «el martes», «el 7 de enero». */
  elDia: (dia: string) => string
}

const FRASES: Record<Lang, Frases> = {
  es: {
    abierto: (hora) => `Abierto ahora, cierra a las ${hora}`,
    abreHoy: (hora) => `Cerrado, abre hoy a las ${hora}`,
    cerrado: 'Cerrado',
    cerradoHoy: (motivo) => `Cerrado hoy (${motivo})`,
    abre: (cerrado, cuando, hora) => `${cerrado}, abre ${cuando} a las ${hora}`,
    manana: 'mañana',
    elDia: (dia) => `el ${dia}`,
  },
  ca: {
    abierto: (hora) => `Obert ara, tanca a les ${hora}`,
    abreHoy: (hora) => `Tancat, obre avui a les ${hora}`,
    cerrado: 'Tancat',
    cerradoHoy: (motivo) => `Tancat avui (${motivo})`,
    abre: (cerrado, cuando, hora) => `${cerrado}, obre ${cuando} a les ${hora}`,
    manana: 'demà',
    elDia: (dia) => `el ${dia}`,
  },
  ar: {
    abierto: (hora) => `مفتوح الآن، نغلق في ${hora}`,
    abreHoy: (hora) => `مغلق، نفتح اليوم في ${hora}`,
    cerrado: 'مغلق',
    cerradoHoy: (motivo) => `مغلق اليوم (${motivo})`,
    abre: (cerrado, cuando, hora) => `${cerrado}، نفتح ${cuando} في ${hora}`,
    manana: 'غدًا',
    elDia: (dia) => `يوم ${dia}`,
  },
}

export interface OpenState {
  open: boolean
  /** Texto corto: «Abierto ahora, cierra a las 24:00». */
  label: string
}

/** Si está abierto y, si no, cuándo abre. null si no abre en los próximos 90 días. */
export function getOpenState(date: Date = new Date(), lang: Lang = 'es'): OpenState | null {
  const frases = FRASES[lang]
  const now = getMadridNow(date)
  const today = scheduleFor(now.ymd)
  const opens = toMinutes(today.opens)
  const closes = toMinutes(today.closes)

  if (opens !== null && closes !== null) {
    if (now.minutes < opens) return { open: false, label: frases.abreHoy(prettyTime(today.opens)) }
    if (now.minutes < closes) return { open: true, label: frases.abierto(prettyTime(today.closes)) }
  }

  // Si hoy cierra por un festivo del panel, se dice el motivo.
  const motivo = today.closed ? today.special?.reason?.[lang] || today.special?.reason?.es : undefined
  const cerrado = motivo ? frases.cerradoHoy(motivo) : frases.cerrado

  for (let dias = 1; dias <= 90; dias++) {
    const ymd = addDays(now.ymd, dias)
    const plan = scheduleFor(ymd)
    if (plan.closed) continue
    // Mañana, el día de la semana o, si falta más de una semana, la fecha.
    const cuando =
      dias === 1 ? frases.manana : frases.elDia(dias < 7 ? nombreDia(dayKeyOf(ymd), lang) : fechaCorta(ymd, lang))
    return { open: false, label: frases.abre(cerrado, cuando, prettyTime(plan.opens)) }
  }
  return null
}
