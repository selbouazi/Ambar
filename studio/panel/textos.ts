import { ALERGENOS } from '../../src/data/alergenos'
import { AR, cambiosAr, diasAr, MESES_AR, sinPublicarAr } from './textos.ar'
import { DIAS, type DiaEspecial, type DiaId, type Horas, type Plato } from './tipos'

// ── Precios y fechas: igual en los dos idiomas ─────────────────────────────

/** 7 → «7 €», 5.5 → «5,50 €». Igual que en la carta de la web. */
export const euros = (n: number) => `${cifra(n)} €`

export const cifra = (n: number) => n.toFixed(Math.round(n * 100) % 100 ? 2 : 0).replace('.', ',')

/** «5,5», «5.50 €» → 5.5. null si no es un precio. */
export function leerPrecio(texto: string): number | null {
  const limpio = texto.replace(/[€\s]/g, '').replace(',', '.')
  if (!/^\d{1,4}(\.\d{0,2})?$/.test(limpio)) return null
  return Math.round(Number(limpio) * 100) / 100
}

/** Con los minutos en UTC, una fecha «2026-12-25» no cambia de día según la zona horaria. */
const fecha = (ymd: string) => new Date(`${ymd}T00:00:00Z`)

export const sumarDias = (ymd: string, n: number) => {
  const d = fecha(ymd)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export const diasEntre = (desde: string, hasta: string) =>
  Math.round((fecha(hasta).getTime() - fecha(desde).getTime()) / 86_400_000)

/** Hoy en El Vendrell, aunque el móvil esté en otra zona horaria. */
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date())

const dia = (ymd: string) => DIAS[(fecha(ymd).getUTCDay() + 6) % 7]

/** Día de la semana de una fecha, con la semana empezando en lunes. */
export const diaDeLaSemana = (ymd: string): DiaId => dia(ymd).id

/** Un día sin horas puestas cuenta como cerrado, igual que en la web. */
export const estaCerrado = (h: Horas | undefined, cerradoSiFalta = false) =>
  (h?.cerrado ?? cerradoSiFalta) || !h?.abre || !h.cierra

// ── Lo que se dice, en cada idioma ─────────────────────────────────────────

export type Idioma = 'es' | 'ar'
export type Frase = keyof typeof AR

const formato = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...opciones })
const CORTA = formato({ day: 'numeric', month: 'long' })
const MES = formato({ month: 'long', year: 'numeric' })
const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** Un nombre en castellano o un precio dentro de una frase en árabe: aislado, para que no se desordene. */
const aislar = (v: string | number) => `\u2068${v}\u2069`

export const rellenar = (texto: string, huecos: readonly (string | number)[], idioma: Idioma) =>
  texto.replace(/\{(\d)\}/g, (_, i) => (idioma === 'ar' ? aislar(huecos[Number(i)]) : String(huecos[Number(i)])))

function hablar(idioma: Idioma) {
  const ar = idioma === 'ar'
  const t = (frase: Frase, ...huecos: (string | number)[]) => rellenar(ar ? AR[frase] : frase, huecos, idioma)

  /** «25 de diciembre». */
  const fechaCorta = (ymd: string) =>
    ar ? `${Number(ymd.slice(8))} ${MESES_AR[Number(ymd.slice(5, 7)) - 1]}` : CORTA.format(fecha(ymd))
  /** «Viernes 25 de diciembre». */
  const fechaLarga = (ymd: string) => `${t(dia(ymd).nombre)} ${fechaCorta(ymd)}`
  const horasDe = (h: Horas | undefined, cerradoSiFalta = false) =>
    estaCerrado(h, cerradoSiFalta) ? t('Cerrado') : t('{0} a {1}', h!.abre!, h!.cierra!)

  return {
    idioma,
    /** El árabe se lee de derecha a izquierda. */
    dir: ar ? ('rtl' as const) : ('ltr' as const),
    lang: ar ? 'ar-MA' : 'es',
    t,
    fechaCorta,
    fechaLarga,
    horasDe,

    /** «Diciembre de 2026». */
    nombreMes: (ymd: string) =>
      ar ? `${MESES_AR[Number(ymd.slice(5, 7)) - 1]} ${ymd.slice(0, 4)}` : mayuscula(MES.format(fecha(ymd))),

    /** «Viernes 25 de diciembre», «Del 25 al 28 de diciembre», «Del 30 de diciembre al 2 de enero». */
    fechasDe: ({ desde, hasta }: DiaEspecial) => {
      if (!desde) return t('Sin fecha')
      if (!hasta || hasta <= desde) return fechaLarga(desde)
      return t(
        'Del {0} al {1}',
        desde.slice(0, 7) === hasta.slice(0, 7) ? Number(desde.slice(8)) : fechaCorta(desde),
        fechaCorta(hasta),
      )
    },

    /** El motivo de un día cerrado. Los de siempre, traducidos; los que se escriben a mano, tal cual. */
    motivoDe: ({ motivo = '' }: DiaEspecial) => (Object.hasOwn(AR, motivo) ? t(motivo as Frase) : motivo),

    precioDe: (p: Plato): string => {
      if (p.consultar) return t('Consultar')
      if (p.variantes?.length)
        return p.variantes
          .map((v) => `${v.etiqueta ?? ''} ${typeof v.precio === 'number' ? euros(v.precio) : '?'}`.trim())
          .join(', ')
      return typeof p.precio === 'number' ? euros(p.precio) : t('Sin precio')
    },

    alergeno: (id: string) => ALERGENOS[id as keyof typeof ALERGENOS]?.[idioma] ?? id,

    /** «1 cambio», «3 cambios». */
    cambios: (n: number) => (ar ? cambiosAr(n) : `${n} ${n === 1 ? 'cambio' : 'cambios'}`),
    sinPublicar: (n: number) => (ar ? sinPublicarAr(n) : 'sin publicar'),
    dias: (n: number) => (ar ? diasAr(n) : `${n} ${n === 1 ? 'día' : 'días'}`),
    letraDe: (d: (typeof DIAS)[number]) => (ar ? d.letraAr : d.letra),
    /** «lunes», «sábados»: para «¿Abres los…?». */
    losDias: (d: (typeof DIAS)[number]) => (ar ? t(d.nombre) : d.nombre.toLowerCase().replace(/([^s])$/, '$1s')),
    coma: ar ? '، ' : ', ',
    /** Primera letra en mayúscula, donde las hay. */
    titulo: mayuscula,
  }
}

export type Habla = ReturnType<typeof hablar>
export const HABLA: Record<Idioma, Habla> = { es: hablar('es'), ar: hablar('ar') }

// ── El idioma elegido ──────────────────────────────────────────────────────

const CAJON = 'ambar-panel:idioma'

/** El que se eligió la última vez en este móvil. La primera vez, el del propio móvil. */
export function idiomaGuardado(): Idioma {
  try {
    const elegido = localStorage.getItem(CAJON)
    if (elegido === 'es' || elegido === 'ar') return elegido
  } catch {
    // Navegación privada: se decide por el idioma del móvil.
  }
  return navigator.language?.startsWith('ar') ? 'ar' : 'es'
}

export function guardarIdioma(idioma: Idioma) {
  try {
    localStorage.setItem(CAJON, idioma)
  } catch {
    // Se queda así hasta que se cierre el panel.
  }
}
