import { createContext, useContext, useSyncExternalStore } from 'react'
import { HABLA, type Habla } from './textos'
import type { Contenido, Plato } from './tipos'
import type { Tienda } from './tienda'

export const TiendaContext = createContext<Tienda | null>(null)

/** Los textos, las fechas y los plurales en el idioma elegido. */
export const HablaContext = createContext<Habla>(HABLA.es)
export const useHabla = () => useContext(HablaContext)

export function useTienda(): Tienda {
  const tienda = useContext(TiendaContext)
  if (!tienda) throw new Error('Falta la tienda del panel')
  return tienda
}

export function useEstado() {
  const tienda = useTienda()
  return useSyncExternalStore(tienda.suscribir, tienda.leer)
}

/** Dentro de las pantallas el contenido ya está cargado. */
export function useContenido(): { publicado: Contenido; borrador: Contenido; tocado: (id: string) => boolean } {
  const { publicado, borrador, cambios } = useEstado()
  if (!publicado || !borrador) throw new Error('El contenido aún no está')
  return { publicado, borrador, tocado: (id) => cambios.some((c) => c.id === id) }
}

export const buscarPlato = (c: Contenido, clave: string): Plato | undefined =>
  c.secciones.flatMap((s) => s.platos ?? []).find((p) => p._key === clave)
