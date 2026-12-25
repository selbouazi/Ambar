/**
 * El logotipo del restaurante. Las variantes de `public/brand/` las genera
 * `npm run brand`, para que el menú no cargue el original entero.
 */
const variantes = (formato) => [160, 320].map((ancho) => `/brand/ambar-logo-${ancho}.${formato} ${ancho}w`).join(', ')

const LOGO_SIZES = '(min-width: 640px) 90px, 70px'

export function LogoMark({ className = 'h-11', alt = 'Ambar · restaurante halal' }) {
  return (
    <picture>
      <source type="image/webp" srcSet={variantes('webp')} sizes={LOGO_SIZES} />
      <img
        src="/brand/ambar-logo-160.png"
        srcSet={variantes('png')}
        sizes={LOGO_SIZES}
        width="552"
        height="407"
        alt={alt}
        decoding="async"
        className={`w-auto object-contain ${className}`}
      />
    </picture>
  )
}

/** El nombre de la casa, en Gloock. */
export function Wordmark({ className = '' }) {
  return <span className={`latino font-display leading-none tracking-[-0.015em] text-ink ${className}`}>Ambar</span>
}
