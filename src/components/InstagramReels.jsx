import Icon from './Icons'
import { instagramHandle, instagramPosts } from '../data/instagram'
import { useT } from '../i18n'

/** De la URL pública del reel a la del reproductor oficial. */
function embedSrc(url) {
  return `${url.replace(/\?.*$/, '').replace(/\/$/, '')}/embed/captioned/`
}

/**
 * Últimos vídeos de Instagram, con el reproductor oficial a la vista desde el
 * principio: arranca en pausa con la portada del propio Instagram y se
 * reproduce al pulsar. Los iframes se cargan de forma diferida, cuando el
 * bloque se acerca a la pantalla.
 *
 * El embed mide siempre `1,25 × ancho + 272 px` (zona del vídeo 4:5, cabecera
 * y pie), así que la caja usa unidades de contenedor para no recortarlo ni
 * dejar huecos: `125cqw + 272px`.
 *
 * Debajo del iframe hay un aviso: es lo que se ve mientras carga, en vez de
 * una caja vacía.
 */
export default function InstagramReels() {
  const t = useT()
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-6">
      {instagramPosts.map((post, i) => (
        <li key={post.id} className="[container-type:inline-size]">
          <div className="relative h-[calc(125cqw+272px)] w-full overflow-hidden border border-cream-100/15 bg-night-900">
            {/* Queda tapado por el iframe al cargar: sin nada enfocable aquí. */}
            <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
              <Icon name="instagram" className="h-8 w-8 text-gold-400" />
              <p className="text-[15px] text-cream-200">{t('Cargando el vídeo de', 'Carregant el vídeo de')} {instagramHandle}…</p>
            </div>
            <iframe
              src={embedSrc(post.reelUrl)}
              title={`${t('Vídeo de Instagram', 'Vídeo d’Instagram')} ${i + 1}`}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
