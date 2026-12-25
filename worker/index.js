import { traerGoogle } from './google.js'

/**
 * Lo único de la web que no es un archivo: las reseñas de Google.
 *
 * Cloudflare sirve las páginas y las fotos por su cuenta, sin pasar por aquí
 * (ver `assets` en wrangler.jsonc). Esto solo se ejecuta en /api/resenas y en
 * las direcciones que no existen, para enseñar la página 404.
 */
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/resenas') return resenas(request, env)
    return env.ASSETS.fetch(request)
  },
}

/**
 * GET /api/resenas → { rating, count, reviewsUri, reviews }
 *
 * Nota y reseñas de Google en directo, sin guardar nada: las condiciones de
 * Google Maps no dejan guardar ni cachear sus datos (salvo el identificador de
 * la ficha). Cada visita que enseña reseñas hace una consulta; para que no
 * haya sorpresas en la factura, hay que poner un tope diario en Google Cloud.
 */
async function resenas(request, env) {
  if (request.method !== 'GET') return json({ error: 'Solo GET' }, 405)
  // Solo para las páginas de la propia web: así un bot que llame aquí directamente no gasta consultas.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return json({ error: 'Solo desde la web' }, 403)

  // Sin clave o si Google falla, la web enseña la nota guardada. Se responde 200
  // con «disponible: false» para que el navegador no apunte un error en la consola.
  if (!env.GOOGLE_PLACES_API_KEY)
    return json({ disponible: false, motivo: 'Falta GOOGLE_PLACES_API_KEY en Cloudflare' })
  try {
    return json({ disponible: true, ...(await traerGoogle(env.GOOGLE_PLACES_API_KEY)) })
  } catch (error) {
    console.error(error)
    return json({ disponible: false, motivo: 'Google no responde' })
  }
}

const json = (datos, status = 200) => Response.json(datos, { status, headers: { 'Cache-Control': 'no-store' } })
