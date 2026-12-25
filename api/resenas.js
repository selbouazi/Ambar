/** Las reseñas de Google cuando la web está en Vercel: el mismo código que en Cloudflare. */
import worker from '../worker/index.js'

export default { fetch: (request) => worker.fetch(request, process.env) }
