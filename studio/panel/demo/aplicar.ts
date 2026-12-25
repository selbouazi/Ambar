/** Lo mismo que hace Sanity al recibir los cambios, para el panel de prueba. */
import type { Mutacion } from '../cambios'
import type { Contenido } from '../tipos'

type Objeto = Record<string, unknown>

/** «platos[_key=="x"].precio» → ['platos', {clave:'x'}, 'precio'] */
const partir = (ruta: string) =>
  [...ruta.matchAll(/\[_key=="([^"]+)"\]|\[(\d+)\]|([^.[\]]+)/g)].map(([, clave, indice, campo]) =>
    clave ? { clave } : indice ? Number(indice) : campo,
  )

type Paso = ReturnType<typeof partir>[number]
const lugar = (donde: unknown, paso: Paso): string | number =>
  typeof paso === 'object' ? (donde as { _key: string }[]).findIndex((x) => x._key === paso.clave) : paso

function llegar(doc: unknown, pasos: Paso[]): Objeto {
  return pasos.reduce<unknown>((aqui, paso) => (aqui as Objeto)[lugar(aqui, paso)], doc) as Objeto
}

export function mutate(contenido: Contenido, mutaciones: Mutacion[], fecha: string): Contenido {
  const nuevo = structuredClone(contenido)
  for (const { patch } of mutaciones) {
    const doc = (patch.id === 'local'
      ? nuevo.local
      : nuevo.secciones.find((s) => s._id === patch.id)) as unknown as Objeto
    for (const [ruta, valor] of Object.entries(patch.set ?? {})) {
      const pasos = partir(ruta)
      const donde = llegar(doc, pasos.slice(0, -1))
      donde[lugar(donde, pasos.at(-1)!)] = structuredClone(valor)
    }
    if (patch.insert) {
      const ruta = patch.insert.after ?? patch.insert.before!
      const pasos = partir(ruta)
      const lista = llegar(doc, pasos.slice(0, -1)) as unknown as unknown[]
      lista.splice(
        Number(lugar(lista, pasos.at(-1)!)) + (patch.insert.after ? 1 : 0),
        0,
        ...structuredClone(patch.insert.items),
      )
    }
    for (const ruta of patch.unset ?? []) {
      const pasos = partir(ruta)
      const donde = llegar(doc, pasos.slice(0, -1))
      const cual = lugar(donde, pasos.at(-1)!)
      if (Array.isArray(donde)) donde.splice(Number(cual), 1)
      else delete donde[cual]
    }
    doc._updatedAt = fecha
  }
  return nuevo
}
