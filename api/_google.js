/**
 * Nota, número de reseñas y reseñas del restaurante, de la API de Google
 * Places (la nueva). La usa la función /api/resenas. La clave va en la
 * variable GOOGLE_PLACES_API_KEY de Vercel: nunca llega al navegador.
 *
 * El guion bajo del nombre hace que Vercel no lo publique como función.
 */

/** Ficha de «Restaurante halal Ambar», Ctra. de Valls 70, El Vendrell. */
export const PLACE_ID = 'ChIJUSfN9RyLoxIRh-hXzqAL_bU'

/** Solo estos campos: Google cobra cada consulta según los campos que pide. */
const CAMPOS = 'rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks'

export async function traerGoogle(clave, { timeout = 8000 } = {}) {
  const respuesta = await fetch(
    `https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=es&regionCode=ES`,
    {
      headers: { 'X-Goog-Api-Key': clave, 'X-Goog-FieldMask': CAMPOS },
      signal: AbortSignal.timeout(timeout),
    },
  )
  if (!respuesta.ok) throw new Error(`Google respondió ${respuesta.status}: ${(await respuesta.text()).slice(0, 300)}`)
  const ficha = await respuesta.json()
  if (typeof ficha.rating !== 'number') throw new Error('Google no devolvió la nota')
  return {
    rating: ficha.rating,
    count: ficha.userRatingCount ?? 0,
    reviewsUri: ficha.googleMapsLinks?.reviewsUri ?? ficha.googleMapsUri ?? null,
    reviews: (ficha.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName ?? null,
        authorUri: r.authorAttribution?.uri ?? null,
        rating: typeof r.rating === 'number' ? r.rating : null,
        // El texto tal como lo escribió la persona, en su idioma.
        text: (r.originalText?.text ?? r.text?.text ?? '').trim(),
        lang: r.originalText?.languageCode ?? r.text?.languageCode ?? 'es',
        publishTime: r.publishTime ?? null,
        reviewUri: r.googleMapsUri ?? null,
      }))
      // Las tres primeras con texto, en el orden de Google (las más relevantes), sin escoger.
      .filter((r) => r.text)
      .slice(0, 3),
  }
}
