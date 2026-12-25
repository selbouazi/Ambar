/**
 * Redes sociales del local. Lo usan la web, scripts/cms.mjs (al compilar) y el
 * panel: el dueño escribe su usuario, o pega el enlace de su perfil, y de ahí
 * sale la dirección. Para añadir otra red, basta con ponerla en esta lista y
 * dibujar su icono en src/components/Icons.jsx y en studio/panel/Iconos.tsx.
 */
export const REDES = [
  {
    id: 'instagram',
    nombre: 'Instagram',
    dominios: ['instagram.com'],
    perfil: (usuario) => `https://www.instagram.com/${usuario}`,
    formato: /^[a-z0-9._]{1,30}$/i,
    // instagram.com/reel/… es un vídeo suelto: no dice de quién es.
    noEsPerfil: ['p', 'reel', 'reels', 'tv', 'explore', 'share', 'stories', 'accounts'],
  },
  {
    id: 'tiktok',
    nombre: 'TikTok',
    dominios: ['tiktok.com'],
    perfil: (usuario) => `https://www.tiktok.com/@${usuario}`,
    formato: /^[a-z0-9._]{2,24}$/i,
    noEsPerfil: ['t', 'tag', 'music', 'discover'],
  },
  {
    id: 'facebook',
    nombre: 'Facebook',
    dominios: ['facebook.com', 'fb.com'],
    perfil: (usuario) => `https://www.facebook.com/${usuario}`,
    formato: /^[a-z0-9.-]{3,80}$/i,
    noEsPerfil: ['watch', 'reel', 'photo', 'photo.php', 'story.php', 'groups', 'events', 'marketplace', 'sharer'],
  },
  {
    id: 'x',
    nombre: 'X (Twitter)',
    dominios: ['x.com', 'twitter.com'],
    perfil: (usuario) => `https://x.com/${usuario}`,
    formato: /^[a-z0-9_]{1,15}$/i,
    noEsPerfil: ['i', 'home', 'search', 'intent', 'share', 'explore'],
  },
]

const RED = Object.fromEntries(REDES.map((red) => [red.id, red]))

/** Páginas de Facebook sin nombre de usuario: se guarda su camino tal cual. */
const FACEBOOK_SIN_NOMBRE =
  /^(profile\.php\?id=\d{5,20}|share\/[\w-]{4,40}|(p|people|pages)\/[\w.%-]{1,120}(\/\d{5,20})?)$/i

/**
 * Lo que puede estar mal, con su texto para la web y para el modo avanzado. El
 * panel lo dice también en árabe (FALLOS_RED_AR en studio/panel/textos.ar.ts).
 */
const FALLOS = {
  otraRed: (red, dato) => `Ese enlace es de ${dato}, no de ${red}.`,
  noEsDeLaRed: (red) => `Ese enlace no es de ${red}.`,
  portada: (red) => `Ese enlace es la portada de ${red}. Falta tu usuario.`,
  sinUsuario: (red) => `Ese enlace no lleva tu usuario. Escríbelo tal como sale en tu perfil de ${red}.`,
  espacios: (red) => `El usuario va sin espacios. Escríbelo tal como sale en tu perfil de ${red}.`,
  formato: (red, dato) => `«${dato}» no puede ser un usuario de ${red}. Mira que esté bien escrito.`,
}

const mal = (red, fallo, dato = '') => ({ error: FALLOS[fallo](red.nombre, dato), fallo, dato })

const esDe = (host, red) => red.dominios.some((d) => host === d || host.endsWith(`.${d}`))

/** ¿Es un enlace? «ambar.es» puede ser un usuario; «instagram.com» o algo con barras, no. */
function comoEnlace(texto) {
  const sinArroba = texto.replace(/^@/, '')
  const conocida = REDES.some((red) =>
    red.dominios.some((d) => new RegExp(`^([\\w-]+\\.)*${d.replace('.', '\\.')}(/|\\?|$)`, 'i').test(sinArroba)),
  )
  if (!/^https?:\/\//i.test(texto) && !texto.includes('/') && !conocida) return null
  try {
    return new URL(/^https?:\/\//i.test(texto) ? texto : `https://${sinArroba}`)
  } catch {
    return null
  }
}

/** Usuario que hay en un enlace a un perfil, o por qué no se puede sacar. */
function deEnlace(red, url) {
  const host = url.hostname.toLowerCase()
  if (!esDe(host, red)) {
    const otra = REDES.find((r) => esDe(host, r))
    return otra ? mal(red, 'otraRed', otra.nombre) : mal(red, 'noEsDeLaRed')
  }
  const partes = url.pathname.split('/').filter(Boolean)
  if (red.id === 'facebook') {
    const id = url.searchParams.get('id')
    const camino = partes[0] === 'profile.php' && id ? `profile.php?id=${id}` : partes.join('/')
    if (FACEBOOK_SIN_NOMBRE.test(camino)) return { usuario: camino }
  }
  const [primera] = partes
  if (!primera) return mal(red, 'portada')
  // vm.tiktok.com/… es un enlace corto: no lleva el nombre dentro.
  const corto = red.id === 'tiktok' && !primera.startsWith('@')
  if (corto || red.noEsPerfil.includes(primera.toLowerCase())) return mal(red, 'sinUsuario')
  return { usuario: primera }
}

/**
 * Lo que escribe el dueño → usuario limpio. Vale «@ambar», «ambar» o el enlace
 * del perfil. Devuelve { usuario } (vacío = sin esa red) o { error, fallo, dato }.
 *
 * @param {string} id
 * @param {unknown} valor
 * @returns {{ usuario?: string, error?: string, fallo?: string, dato?: string }}
 */
export function leerUsuario(id, valor) {
  const red = RED[id]
  const texto = typeof valor === 'string' ? valor.trim() : ''
  if (!red || !texto) return { usuario: '' }
  if (red.id === 'facebook' && FACEBOOK_SIN_NOMBRE.test(texto)) return { usuario: texto }
  const url = comoEnlace(texto)
  const leido = url ? deEnlace(red, url) : { usuario: texto }
  if (leido.error) return leido
  const usuario = leido.usuario.replace(/^@+\s*/, '')
  if (!usuario) return { usuario: '' }
  if (red.id === 'facebook' && FACEBOOK_SIN_NOMBRE.test(usuario)) return { usuario }
  if (/\s/.test(usuario)) return mal(red, 'espacios')
  if (!red.formato.test(usuario)) return mal(red, 'formato', usuario.slice(0, 40))
  return { usuario }
}

/**
 * Dirección del perfil.
 * @type {(id: string, usuario: string) => string}
 */
export const enlaceDe = (id, usuario) => RED[id].perfil(usuario)

/**
 * Cómo se enseña: «@ambar», o el nombre de la red si la página no tiene usuario.
 * @type {(id: string, usuario: string) => string}
 */
export const etiquetaDe = (id, usuario) =>
  id === 'facebook' && FACEBOOK_SIN_NOMBRE.test(usuario) ? RED[id].nombre : `@${usuario}`

/** { instagram: 'ambar' } → las redes que hay, en orden, con su dirección. */
export const listarRedes = (redes) =>
  REDES.flatMap(({ id, nombre }) => {
    const { usuario } = leerUsuario(id, redes?.[id])
    return usuario ? [{ id, nombre, usuario, etiqueta: etiquetaDe(id, usuario), enlace: enlaceDe(id, usuario) }] : []
  })
