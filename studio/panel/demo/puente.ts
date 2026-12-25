/**
 * El panel de prueba: lee la carta de verdad (es pública), pero «publica» solo
 * en la memoria del navegador. No necesita cuenta y no puede tocar la web.
 *
 *   cd studio && npm run prueba
 */
import { mutate } from './aplicar'
import { SITE_URL } from '../../../src/data/direccion'
import local from '../../../src/data/local.json'
import proyecto from '../../proyecto.json'
import { direccionFoto } from '../foto'
import { CONSULTA } from '../sanity'
import type { Puente } from '../tienda'
import type { Contenido } from '../tipos'

const espera = (ms: number) => new Promise((listo) => setTimeout(listo, ms))

export function puentePrueba(): Puente {
  let datos: Contenido | undefined
  let publicado = ''
  let desde = 0
  const { projectId, dataset } = proyecto
  return {
    clave: 'prueba',
    web: SITE_URL,
    // Las fotos subidas aquí no llegan a ningún sitio: al recargar la página ya no están.
    urlFoto: (foto, ancho) =>
      /^image-[a-f0-9]{40}-/.test(foto.asset?._ref ?? '') ? direccionFoto(projectId, dataset, foto, ancho) : null,
    async leer() {
      if (!datos) {
        const respuesta = await fetch(
          `/sanity/v2025-02-19/data/query/${dataset}?perspective=published&query=${encodeURIComponent(CONSULTA)}`,
        )
        const { result } = (await respuesta.json()) as { result: Contenido }
        datos = { ...result, local: { redes: local.redes, ...result.local } }
      }
      return structuredClone(datos)
    },
    async enviar(mutaciones) {
      await espera(900)
      publicado = new Date().toISOString()
      desde = Date.now()
      datos = mutate(datos!, mutaciones, publicado)
    },
    async subirFoto(foto) {
      await espera(1200)
      const huella = await foto.arrayBuffer().then((b) => new Uint8Array(b).reduce((h, x) => (h * 31 + x) >>> 0, 7))
      return `image-${huella.toString(16)}-1200x900-jpg`
    },
    // Hace como que la web tarda unos segundos en actualizarse.
    enLaWeb: async () => (Date.now() - desde > 6000 ? publicado : null),
  }
}
