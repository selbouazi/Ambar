/** Lo que guarda Sanity, con la forma de los esquemas de studio/schemas. */

export const DIAS = [
  { id: 'lunes', nombre: 'Lunes', letra: 'L', letraAr: 'ن' },
  { id: 'martes', nombre: 'Martes', letra: 'M', letraAr: 'ث' },
  { id: 'miercoles', nombre: 'Miércoles', letra: 'X', letraAr: 'ر' },
  { id: 'jueves', nombre: 'Jueves', letra: 'J', letraAr: 'خ' },
  { id: 'viernes', nombre: 'Viernes', letra: 'V', letraAr: 'ج' },
  { id: 'sabado', nombre: 'Sábado', letra: 'S', letraAr: 'س' },
  { id: 'domingo', nombre: 'Domingo', letra: 'D', letraAr: 'ح' },
] as const

export type DiaId = (typeof DIAS)[number]['id']

export interface Horas {
  cerrado?: boolean
  abre?: string
  cierra?: string
}

export interface DiaEspecial extends Horas {
  _key: string
  _type: 'diaEspecial'
  desde?: string
  hasta?: string
  motivo?: string
  motivoCa?: string
  motivoAr?: string
}

export interface Foto {
  _type: 'image'
  asset?: { _type: 'reference'; _ref: string }
  hotspot?: { _type?: 'sanity.imageHotspot'; x: number; y: number; width: number; height: number }
  crop?: { _type?: 'sanity.imageCrop'; top: number; bottom: number; left: number; right: number }
}

export interface Variante {
  _key: string
  _type: 'variante'
  etiqueta?: string
  precio?: number
}

export interface Plato {
  _key: string
  _type: 'plato'
  nombre?: string
  precio?: number
  variantes?: Variante[]
  consultar?: boolean
  descripcion?: string
  foto?: Foto
  fotoPorConfirmar?: boolean
  etiquetas?: string[]
  alergenos?: string[]
  oculto?: boolean
  nombreCa?: string
  nombreAr?: string
  descripcionCa?: string
  descripcionAr?: string
}

export interface Seccion {
  _id: string
  _type: 'categoria'
  _updatedAt?: string
  nombre?: string
  orden?: number
  platos?: Plato[]
}

export type Redes = Partial<Record<string, string>>

export interface Local {
  _id: 'local'
  _type: 'local'
  _updatedAt?: string
  horario?: Partial<Record<DiaId, Horas & { _type?: 'diaHorario' }>>
  diasEspeciales?: DiaEspecial[]
  redes?: Redes
}

/** Todo lo que se edita en el panel. */
export interface Contenido {
  local: Local
  secciones: Seccion[]
}

/** Identificador para un plato o un día nuevo. */
export const claveNueva = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('')
