/** El puente entre el panel y Sanity (ver `Puente` en tienda.ts). */
import type { SanityClient } from 'sanity'
import { SITE_URL } from '../../src/data/direccion'
import { direccionFoto } from './foto'
import type { Mutacion } from './cambios'
import type { Puente } from './tienda'
import type { Local, Seccion } from './tipos'

export const VERSION_API = '2025-02-19'

export const CONSULTA = `{
  "local": *[_id == "local"][0],
  "secciones": *[_type == "categoria" && !(_id in path("drafts.**"))] | order(orden asc)
}`

/** De cuándo es lo último que enseña la web pública (lo escribe scripts/cms.mjs al compilar). */
export async function enLaWeb(): Promise<string | null> {
  const respuesta = await fetch(`${SITE_URL}/publicado.json?${Date.now()}`, { cache: 'no-store' })
  return respuesta.ok ? (((await respuesta.json()) as { hasta?: string }).hasta ?? null) : null
}

export function puenteSanity(cliente: SanityClient): Puente {
  const { projectId = '', dataset = '' } = cliente.config()
  const publicado = cliente.withConfig({ perspective: 'published', useCdn: false })
  return {
    clave: `${projectId}/${dataset}`,
    web: SITE_URL,
    urlFoto: (foto, ancho) => direccionFoto(projectId, dataset, foto, ancho),
    enLaWeb,

    async leer() {
      const datos = await publicado.fetch<{ local: Local | null; secciones: Seccion[] }>(CONSULTA)
      return { local: datos.local ?? { _id: 'local', _type: 'local' }, secciones: datos.secciones }
    },

    async enviar(mutaciones) {
      // Si alguien dejó un borrador a medias en el modo avanzado, se le hace el
      // mismo cambio: si no, al publicarlo después volvería el precio de antes.
      const tocados = [...new Set(mutaciones.map((m) => m.patch.id))]
      const borradores = new Set(
        await cliente
          .withConfig({ perspective: 'raw', useCdn: false })
          .fetch<string[]>('*[_id in $ids]._id', { ids: tocados.map((id) => `drafts.${id}`) }),
      )
      const tambien: Mutacion[] = mutaciones
        .filter((m) => borradores.has(`drafts.${m.patch.id}`))
        .map((m) => ({ patch: { ...m.patch, id: `drafts.${m.patch.id}` } }))
      const crear = tocados.includes('local') ? [{ createIfNotExists: { _id: 'local', _type: 'local' } }] : []
      await cliente.request({
        method: 'POST',
        uri: `/data/mutate/${dataset}`,
        query: { visibility: 'sync' },
        body: { mutations: [...crear, ...mutaciones, ...tambien] },
        tag: 'panel.publicar',
      })
    },

    async subirFoto(foto) {
      const { _id } = await cliente.assets.upload('image', foto, { filename: 'foto.jpg' })
      return _id
    },
  }
}
