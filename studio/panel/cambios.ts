/**
 * Compara lo publicado con lo que se ha tocado en el panel. De ahí salen la
 * lista de cambios que ve el dueño y lo que se manda a Sanity: solo lo que ha
 * cambiado, para no pisar lo que otra persona edite a la vez.
 */
import { REDES, etiquetaDe } from '../../src/lib/redes.js'
import { euros, HABLA, rellenar, type Habla } from './textos'
import { DIAS, type Contenido, type DiaEspecial, type Plato } from './tipos'

type Objeto = Record<string, unknown>
type ConClave = Objeto & { _key: string }

const esObjeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null && !Array.isArray(v)
/** Listas de Sanity en las que cada elemento tiene su _key (platos, días…). */
const esLista = (v: unknown): v is ConClave[] =>
  Array.isArray(v) && v.length > 0 && v.every((x) => esObjeto(x) && typeof x._key === 'string')
const esListaOVacia = (v: unknown): v is ConClave[] => esLista(v) || (Array.isArray(v) && v.length === 0)

export function igual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => igual(x, b[i]))
  if (esObjeto(a) && esObjeto(b))
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => igual(a[k], b[k]))
  return false
}

// ── Lo que se manda a Sanity ───────────────────────────────────────────────

export interface Parche {
  id: string
  set?: Objeto
  unset?: string[]
  insert?: { after?: string; before?: string; items: unknown[] }
}
export interface Mutacion {
  patch: Parche
}

const DEL_SISTEMA = new Set(['_id', '_type', '_rev', '_createdAt', '_updatedAt', '_system'])

/** Cambios para pasar de `antes` a `ahora`, campo a campo. */
export function mutaciones(id: string, antes: Objeto, ahora: Objeto): Mutacion[] {
  const set: Objeto = {}
  const unset: string[] = []
  const insertar: NonNullable<Parche['insert']>[] = []

  const comparar = (a: Objeto, b: Objeto, ruta: string) => {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!ruta && DEL_SISTEMA.has(k)) continue
      const aqui = ruta ? `${ruta}.${k}` : k
      const [x, y] = [a[k], b[k]]
      if (igual(x, y)) continue
      if (y === undefined) unset.push(aqui)
      else if (esLista(x) && esListaOVacia(y)) compararLista(x, y, aqui)
      else if (esObjeto(x) && esObjeto(y)) comparar(x, y, aqui)
      else set[aqui] = y
    }
  }

  const compararLista = (a: ConClave[], b: ConClave[], ruta: string) => {
    const enB = new Set(b.map((x) => x._key))
    const deA = new Map(a.map((x) => [x._key, x]))
    const siguen = b.filter((x) => deA.has(x._key)).map((x) => x._key)
    // Si han cambiado de orden, se manda la lista entera.
    if (
      !igual(
        siguen,
        a.filter((x) => enB.has(x._key)).map((x) => x._key),
      )
    ) {
      set[ruta] = b
      return
    }
    for (const x of a) if (!enB.has(x._key)) unset.push(`${ruta}[_key=="${x._key}"]`)
    b.forEach((y, i) => {
      const x = deA.get(y._key)
      if (x) comparar(x, y, `${ruta}[_key=="${y._key}"]`)
      else
        insertar.push(
          i === 0 ? { before: `${ruta}[0]`, items: [y] } : { after: `${ruta}[_key=="${b[i - 1]._key}"]`, items: [y] },
        )
    })
  }

  comparar(antes, ahora, '')
  const lista: Mutacion[] = []
  if (Object.keys(set).length) lista.push({ patch: { id, set } })
  // Primero se añade y luego se quita: así nunca falta el elemento de referencia.
  for (const insert of insertar) lista.push({ patch: { id, insert } })
  if (unset.length) lista.push({ patch: { id, unset } })
  return lista
}

export const mutacionesDe = (antes: Contenido, ahora: Contenido): Mutacion[] => [
  ...mutaciones('local', antes.local as unknown as Objeto, ahora.local as unknown as Objeto),
  ...ahora.secciones.flatMap((s) => {
    const previa = antes.secciones.find((x) => x._id === s._id)
    return previa ? mutaciones(s._id, previa as unknown as Objeto, s as unknown as Objeto) : []
  }),
]

/**
 * Junta tres versiones: lo que he cambiado yo (de `base` a `mio`) sobre lo
 * último que hay publicado (`suyo`). Si nadie más ha tocado nada, sale `mio`.
 */
export function fusionar<T>(base: T, mio: T, suyo: T): T {
  if (igual(base, mio)) return suyo
  if (igual(base, suyo)) return mio
  if (esListaOVacia(mio) && esListaOVacia(suyo)) {
    const antes = new Map((esListaOVacia(base) ? base : []).map((x) => [x._key, x]))
    const mios = new Map(mio.map((x) => [x._key, x]))
    const lista = suyo
      .filter((x) => mios.has(x._key) || !antes.has(x._key))
      .map((x) => (mios.has(x._key) ? fusionar(antes.get(x._key) ?? x, mios.get(x._key)!, x) : x))
    mio.forEach((x, i) => {
      if (antes.has(x._key) || lista.some((y) => y._key === x._key)) return
      const previo = i > 0 ? lista.findIndex((y) => y._key === mio[i - 1]._key) : -1
      lista.splice(previo + 1 || (i ? lista.length : 0), 0, x)
    })
    return lista as T
  }
  if (esObjeto(mio) && esObjeto(suyo)) {
    const b: Objeto = esObjeto(base) ? base : {}
    const junto: Objeto = {}
    for (const k of new Set([...Object.keys(suyo), ...Object.keys(mio)])) {
      const v = fusionar(b[k], (mio as Objeto)[k], (suyo as Objeto)[k])
      if (v !== undefined) junto[k] = v
    }
    return junto as T
  }
  return mio
}

export const fusionarContenido = (base: Contenido, mio: Contenido, suyo: Contenido): Contenido => ({
  local: fusionar(base.local, mio.local, suyo.local),
  secciones: suyo.secciones.map((s) => {
    const b = base.secciones.find((x) => x._id === s._id)
    const m = mio.secciones.find((x) => x._id === s._id)
    return b && m ? fusionar(b, m, s) : s
  }),
})

// ── Lo que ve el dueño ─────────────────────────────────────────────────────

export type Pantalla = 'carta' | 'horario' | 'dias' | 'redes'

export interface Detalle {
  texto?: string
  antes?: string
  ahora?: string
}

export interface Cambio {
  id: string
  pantalla: Pantalla
  /** En el idioma del panel. */
  titulo: (h: Habla) => string
  detalles: (h: Habla) => Detalle[]
  /** Deja esto como está publicado. */
  deshacer: (borrador: Contenido) => void
}

/** El precio de antes y el de ahora. En un plato con tamaños, solo los tamaños que cambian. */
function detallesPrecio(a: Plato, b: Plato, { precioDe, idioma }: Habla): Detalle[] {
  const [de, en] = [a.variantes ?? [], b.variantes ?? []]
  const mismosTamanos =
    !a.consultar &&
    !b.consultar &&
    en.length > 0 &&
    de.length === en.length &&
    en.every((v, i) => v._key === de[i]._key && v.etiqueta === de[i].etiqueta)
  if (!mismosTamanos) return precioDe(a) === precioDe(b) ? [] : [{ antes: precioDe(a), ahora: precioDe(b) }]
  const precio = (n?: number) => (typeof n === 'number' ? euros(n) : '?')
  return en.flatMap((v, i) =>
    v.precio === de[i].precio
      ? []
      : [
          {
            texto: rellenar('{0}: ', [v.etiqueta ?? ''], idioma),
            antes: precio(de[i].precio),
            ahora: precio(v.precio),
          },
        ],
  )
}

function detallesPlato(a: Plato, b: Plato, h: Habla): Detalle[] {
  const { t, coma, alergeno } = h
  const lista = detallesPrecio(a, b, h)
  if (Boolean(a.oculto) !== Boolean(b.oculto))
    lista.push({ texto: t(b.oculto ? 'Ya no sale en la carta' : 'Vuelve a salir en la carta') })
  if (a.foto?.asset?._ref !== b.foto?.asset?._ref) lista.push({ texto: t(b.foto ? 'Foto nueva' : 'Sin foto') })
  else if (!igual(a.foto, b.foto)) lista.push({ texto: t('Foto centrada de otra manera') })
  if ((a.nombre ?? '') !== (b.nombre ?? '')) lista.push({ antes: a.nombre, ahora: b.nombre })
  if ((a.descripcion ?? '') !== (b.descripcion ?? ''))
    lista.push({ texto: t(b.descripcion ? 'Descripción nueva' : 'Sin descripción') })
  if (!igual(a.alergenos ?? [], b.alergenos ?? []))
    lista.push({
      texto: b.alergenos?.length ? t('Alérgenos: {0}', b.alergenos.map(alergeno).join(coma)) : t('Sin alérgenos'),
    })
  return lista.length ? lista : [{ texto: t('Otros datos') }]
}

const motivo = (d: DiaEspecial, h: Habla) =>
  d.motivo ? `${h.horasDe(d, true)} (${h.motivoDe(d)})` : h.horasDe(d, true)
/** Para comparar da igual el idioma. */
const { horasDe, fechasDe } = HABLA.es

export function listarCambios(antes: Contenido, ahora: Contenido): Cambio[] {
  const cambios: Cambio[] = []

  for (const s of ahora.secciones) {
    const previa = antes.secciones.find((x) => x._id === s._id)
    if (!previa) continue
    const enBorrador = (c: Contenido) => c.secciones.find((x) => x._id === s._id)!
    const deA = new Map((previa.platos ?? []).map((p) => [p._key, p]))
    const enB = new Set((s.platos ?? []).map((p) => p._key))
    for (const p of s.platos ?? []) {
      const a = deA.get(p._key)
      if (!a) {
        cambios.push({
          id: `plato:${p._key}`,
          pantalla: 'carta',
          titulo: (h) => p.nombre || h.t('Plato sin nombre'),
          detalles: (h) => [{ texto: h.t('Plato nuevo en {0}, {1}', s.nombre ?? '', h.precioDe(p)) }],
          deshacer: (c) => {
            const seccion = enBorrador(c)
            seccion.platos = seccion.platos?.filter((x) => x._key !== p._key)
          },
        })
      } else if (!igual(a, p)) {
        cambios.push({
          id: `plato:${p._key}`,
          pantalla: 'carta',
          titulo: (h) => a.nombre || p.nombre || h.t('Plato'),
          detalles: (h) => detallesPlato(a, p, h),
          deshacer: (c) => {
            const seccion = enBorrador(c)
            seccion.platos = seccion.platos?.map((x) => (x._key === p._key ? structuredClone(a) : x))
          },
        })
      }
    }
    ;(previa.platos ?? []).forEach((a, i) => {
      if (enB.has(a._key)) return
      cambios.push({
        id: `plato:${a._key}`,
        pantalla: 'carta',
        titulo: (h) => a.nombre || h.t('Plato'),
        detalles: (h) => [{ texto: h.t('Borrado de {0}', s.nombre ?? '') }],
        deshacer: (c) => enBorrador(c).platos?.splice(i, 0, structuredClone(a)),
      })
    })
  }

  for (const { id, nombre } of DIAS) {
    const [a, b] = [antes.local.horario?.[id], ahora.local.horario?.[id]]
    if (horasDe(a) === horasDe(b)) continue
    cambios.push({
      id: `horario:${id}`,
      pantalla: 'horario',
      titulo: (h) => h.t(nombre),
      detalles: (h) => [{ antes: h.horasDe(a), ahora: h.horasDe(b) }],
      deshacer: (c) => {
        c.local.horario = { ...c.local.horario, [id]: structuredClone(a) }
      },
    })
  }

  const deA = new Map((antes.local.diasEspeciales ?? []).map((d) => [d._key, d]))
  const enB = new Set((ahora.local.diasEspeciales ?? []).map((d) => d._key))
  const poner = (c: Contenido, clave: string, d?: DiaEspecial) => {
    const otros = (c.local.diasEspeciales ?? []).filter((x) => x._key !== clave)
    c.local.diasEspeciales = d ? [...otros, structuredClone(d)] : otros
  }
  for (const d of ahora.local.diasEspeciales ?? []) {
    const a = deA.get(d._key)
    if (igual(a, d)) continue
    cambios.push({
      id: `dia:${d._key}`,
      pantalla: 'dias',
      titulo: (h) => h.fechasDe(d),
      detalles: (h) => [
        a && fechasDe(a) === fechasDe(d) ? { antes: motivo(a, h), ahora: motivo(d, h) } : { texto: motivo(d, h) },
      ],
      deshacer: (c) => poner(c, d._key, a),
    })
  }
  for (const a of antes.local.diasEspeciales ?? []) {
    if (enB.has(a._key)) continue
    cambios.push({
      id: `dia:${a._key}`,
      pantalla: 'dias',
      titulo: (h) => h.fechasDe(a),
      detalles: (h) => [{ texto: h.t('Se abre como siempre') }],
      deshacer: (c) => poner(c, a._key, a),
    })
  }

  for (const { id, nombre } of REDES) {
    const [a, b] = [antes.local.redes?.[id] ?? '', ahora.local.redes?.[id] ?? '']
    if (a === b) continue
    cambios.push({
      id: `red:${id}`,
      pantalla: 'redes',
      titulo: () => nombre,
      detalles: (h) => [{ antes: a && etiquetaDe(id, a), ahora: b ? etiquetaDe(id, b) : h.t('Fuera de la web') }],
      deshacer: (c) => {
        const redes = { ...c.local.redes }
        if (a) redes[id] = a
        else delete redes[id]
        c.local.redes = redes
      },
    })
  }
  return cambios
}

/** Lo que falta para poder publicar: un plato sin nombre o sin precio se vería mal en la web. */
export function faltaAlgo(ahora: Contenido): { plato: Plato; motivo: 'nombre' | 'precio' } | null {
  for (const p of ahora.secciones.flatMap((s) => s.platos ?? [])) {
    if (!p.nombre?.trim()) return { plato: p, motivo: 'nombre' }
    const conPrecio =
      typeof p.precio === 'number' ||
      p.consultar ||
      (p.variantes?.length && p.variantes.every((v) => typeof v.precio === 'number'))
    if (!conPrecio) return { plato: p, motivo: 'precio' }
  }
  return null
}
