import { useEffect, useState } from 'react'
import copia from '../data/google.json'
import { site } from '../data/site'

/**
 * Nota, número de reseñas y tres reseñas de Google.
 *
 * En el navegador se piden en directo a /api/resenas, una función de Vercel
 * que guarda la clave de Google. Mientras llegan, y si no llegan, se ve la
 * copia escrita a mano (src/data/google.json y las reseñas de site.ts): es lo
 * que trae el HTML generado al compilar, así que nada salta al cargar.
 */

/** Lo que se ve sin datos en directo. */
const COPIA = {
  rating: copia.rating,
  count: copia.count,
  reviewsUri: null,
  reviews: site.reviews.map(({ id, author, text }) => ({ id, author, text, lang: 'es', rating: null })),
  live: false,
}

let vivo = null
let pedido = null
const oyentes = new Set()

/** Una sola consulta por visita, aunque haya varias partes de la página que la usen. */
function pedirGoogle() {
  pedido ??= fetch('/api/resenas', { headers: { accept: 'application/json' } })
    .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
    .then((datos) => {
      if (!datos || typeof datos.rating !== 'number') return
      vivo = {
        rating: datos.rating,
        count: datos.count,
        reviewsUri: datos.reviewsUri ?? null,
        // Si Google no devuelve reseñas con texto, se quedan las de la copia.
        reviews: datos.reviews?.length
          ? datos.reviews.map((r, i) => ({ ...r, id: `google-${i}`, live: true }))
          : COPIA.reviews,
        live: true,
      }
      oyentes.forEach((avisar) => avisar(vivo))
    })
    .catch(() => {})
  return pedido
}

/**
 * Datos de Google para pintar. Con `pedir: false` no se consulta nada: se
 * usan los datos en directo solo si otra parte de la página ya los pidió.
 */
export function useGoogle({ pedir = true } = {}) {
  const [datos, setDatos] = useState(null)
  useEffect(() => {
    oyentes.add(setDatos)
    if (vivo) setDatos(vivo)
    else if (pedir) pedirGoogle()
    return () => {
      oyentes.delete(setDatos)
    }
  }, [pedir])
  return datos ?? COPIA
}

/** 4.9 → «4,9». */
export { notaGoogle as formatoNota } from '../data/site'
