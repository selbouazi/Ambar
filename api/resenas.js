import { traerGoogle } from './_google.js'

/**
 * GET /api/resenas → { rating, count, reviewsUri, reviews }
 *
 * Nota y reseñas de Google en directo, sin guardar nada: las condiciones de
 * Google Maps no dejan guardar ni cachear sus datos (salvo el identificador de
 * la ficha). Cada visita que enseña reseñas hace una consulta; para que no
 * haya sorpresas en la factura, hay que poner un tope diario en Google Cloud.
 */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Solo GET' })
  // Solo para las páginas de la propia web: así un bot que llame aquí directamente no gasta consultas.
  if (req.headers['sec-fetch-site'] !== 'same-origin') return res.status(403).json({ error: 'Solo desde la web' })

  // Sin clave o si Google falla, la web enseña la nota guardada. Se responde 200
  // con «disponible: false» para que el navegador no apunte un error en la consola.
  const clave = process.env.GOOGLE_PLACES_API_KEY
  if (!clave) return res.status(200).json({ disponible: false, motivo: 'Falta GOOGLE_PLACES_API_KEY en Vercel' })
  try {
    return res.status(200).json({ disponible: true, ...(await traerGoogle(clave)) })
  } catch (error) {
    console.error(error)
    return res.status(200).json({ disponible: false, motivo: 'Google no responde' })
  }
}
