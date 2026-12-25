import { site } from '../data/site'
import { addDays, getMadridNow, scheduleFor, toMinutes } from './hours'
import { LOCALE_FECHAS } from './resumen-horario'

/**
 * La reserva sin la pantalla: qué días y a qué horas se puede venir y el
 * mensaje que se manda. No se guarda nada ni pasa por ningún servidor.
 */

const HOY_Y_MANANA = {
  es: ['Hoy,', 'Mañana,'],
  ca: ['Avui,', 'Demà,'],
  ar: ['اليوم،', 'غدًا،'],
}

/** Cada media hora, desde que abre hasta una hora antes de cerrar y después de `desdeMinuto`. */
export function horasDeReserva({ opens, closes }, desdeMinuto = -1) {
  const horas = []
  for (let m = toMinutes(opens); m <= toMinutes(closes) - 60; m += 30) {
    if (m > desdeMinuto) horas.push(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`)
  }
  return horas
}

/** Los próximos 10 días en que abre el local. Hoy solo sale si aún queda alguna hora. */
export function proximosDias(lang, fecha = new Date()) {
  const ahora = getMadridNow(fecha)
  const formato = new Intl.DateTimeFormat(LOCALE_FECHAS[lang], {
    timeZone: 'Europe/Madrid',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const dias = []
  for (let i = 0; dias.length < 10 && i < 30; i++) {
    const valor = addDays(ahora.ymd, i)
    const plan = scheduleFor(valor)
    if (plan.closed) continue
    if (i === 0 && !horasDeReserva(plan, ahora.minutes).length) continue
    const texto = formato.format(new Date(`${valor}T12:00:00Z`))
    const etiqueta = i < 2 ? `${HOY_Y_MANANA[lang][i]} ${texto}` : texto
    dias.push({ valor, texto, etiqueta, plan, hoy: i === 0 })
  }
  return dias
}

/** «para 2 personas». `mas` es el grupo de más de 10. */
const PARA_CUANTOS = {
  es: (n) => (n === 'mas' ? 'más de 10 personas' : n === '1' ? '1 persona' : `${n} personas`),
  ca: (n) => (n === 'mas' ? 'més de 10 persones' : n === '1' ? '1 persona' : `${n} persones`),
  // En árabe, uno y dos tienen su propia forma.
  ar: (n) => ({ mas: 'لأكثر من 10 أشخاص', 1: 'لشخص واحد', 2: 'لشخصين' })[n] ?? `لـ ${n} أشخاص`,
}

const MENSAJE = {
  es: ({ cuantos, dia, hora }) =>
    `Hola, quería reservar mesa en ${site.shortName} para ${cuantos} el ${dia} a las ${hora}.`,
  ca: ({ cuantos, dia, hora }) =>
    `Hola, voldria reservar taula a ${site.shortName} per a ${cuantos} el ${dia} a les ${hora}.`,
  ar: ({ cuantos, dia, hora }) =>
    `السلام عليكم، أود حجز طاولة في ${site.shortName} ${cuantos} يوم ${dia} في الساعة ${hora}.`,
}

const A_NOMBRE_DE = {
  es: (nombre) => ` A nombre de ${nombre}.`,
  ca: (nombre) => ` A nom de ${nombre}.`,
  ar: (nombre) => ` باسم ${nombre}.`,
}

/** El mensaje de la reserva, listo para mandar por WhatsApp. */
export function mensajeDeReserva(lang, { dia, hora, personas, nombre }) {
  const mensaje = MENSAJE[lang]({ dia, hora, cuantos: PARA_CUANTOS[lang](personas) })
  return nombre ? mensaje + A_NOMBRE_DE[lang](nombre) : mensaje
}

export const enlaceWhatsapp = (texto) => `https://wa.me/${site.orders.whatsapp}?text=${encodeURIComponent(texto)}`
