import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import Photo from './Photo'
import Icon from './Icons'
import { Eyebrow } from './SectionHeading'
import { menu, formatPrice, priceOf } from '../data/menu'
import { telHref } from '../data/site'

/**
 * La carta en un carrusel 3D: las categorías arriba, los platos girando en
 * perspectiva alrededor de la foto de la categoría y, abajo, la ficha del
 * plato elegido. Se arrastra (ratón o dedo), con flechas o con el teclado.
 *
 * Solo `transform` y `opacity`. Con movimiento reducido, sin muelle ni
 * inercia: los platos se colocan directamente.
 */

/** Foto central por categoría. Sin foto real del plato → panel de marca. */
const CATEGORY_PHOTO = {
  entrantes: 'marisco',
  platos: 'tajine',
  'platos-combinados': 'galeria03',
  pescado: 'lubina',
  batidos: 'galeria06',
  bebidas: 'galeria01',
}

const TAG_LABEL = {
  'solo-viernes': 'Solo viernes',
  'menu-2': 'Menú +2 €',
  'por-persona': 'Por persona',
}

/** Medidas del escenario según el ancho disponible. */
function layoutFor(width) {
  const small = width < 640
  const photoW = small ? 150 : 300
  const cardW = small ? 120 : 200
  const spacing = small ? 92 : 210
  // Las tarjetas más cercanas (a media posición del centro) quedan junto a
  // la foto, sin taparla: x(0.5) = mitad de la foto + 58 % de la tarjeta.
  const gap = (photoW / 2 + cardW * 0.58 - spacing / 2) / Math.tanh(1)
  return {
    small,
    photoW,
    photoH: photoW * 1.25,
    cardW,
    cardH: cardW * 1.25,
    spacing,
    gap,
    stageH: small ? 340 : 560,
  }
}

/** Posición de reposo: a medio paso, para que ningún plato quede detrás. */
const restFor = (count) => Math.floor((count - 1) / 2) + (count % 2 === 0 ? 0.5 : -0.5)
const clampRot = (value, count) => Math.min(count - 0.5, Math.max(-0.5, value))
const snap = (value) => Math.round(value - 0.5) + 0.5

function DishCard({ item, index, total, rot, layout, selected, onSelect, onFocusCard }) {
  const { spacing, gap, cardW, cardH } = layout
  const d = useTransform(rot, (r) => index - r)
  const x = useTransform(d, (v) => v * spacing + gap * Math.tanh(2 * v))
  // Cuanto más lejos, más hundido y más girado (como un anillo visto de
  // frente). Al cruzar el centro, el plato pasa por detrás de la foto.
  const z = useTransform(d, (v) => -(Math.min(Math.abs(v), 4) - 0.5) * 150 - 300 * Math.exp(-v * v * 6))
  const rotateY = useTransform(d, (v) => -Math.sign(v) * Math.min(Math.abs(v) + 0.25, 3) * 13)
  const opacity = useTransform(d, (v) => {
    const a = Math.abs(v)
    if (a > 3.6) return Math.max(0, 1 - (a - 3.6) * 1.6)
    return 1
  })
  const pointerEvents = useTransform(d, (v) => (Math.abs(v) > 4.1 ? 'none' : 'auto'))

  const price = item.variants?.length
    ? `desde ${formatPrice(Math.min(...item.variants.map((v) => v.price)))}`
    : priceOf(item)

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(index)}
      onFocus={() => onFocusCard(index)}
      aria-pressed={selected}
      aria-label={`${item.name}, ${price}`}
      style={{
        x,
        z,
        rotateY,
        opacity,
        pointerEvents,
        width: cardW,
        height: cardH,
        marginLeft: -cardW / 2,
        marginTop: -cardH / 2,
      }}
      className={`absolute left-1/2 top-1/2 flex flex-col justify-between border p-3 text-left transition-colors duration-200 sm:p-5 ${
        selected
          ? 'border-gold-500 bg-night-800'
          : 'border-cream-100/20 bg-night-900 hover:border-cream-100/45'
      }`}
    >
      <span className="tnum text-label text-cream-300">
        {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
      <span className="text-body-sm font-semibold leading-snug text-cream-50 sm:text-lg">
        {item.name}
      </span>
      <span className="tnum text-body-sm font-semibold text-gold-400 sm:text-title">{price}</span>
    </motion.button>
  )
}

export default function CartaGiratoria({ title, description }) {
  const reduce = useReducedMotion()
  const stageRef = useRef(null)
  const [width, setWidth] = useState(1200)
  const [catIndex, setCatIndex] = useState(1) // «Platos»: tajín y cuscús primero
  const [selected, setSelected] = useState(0)

  const category = menu[catIndex]
  const items = category.items
  const layout = layoutFor(width)

  const rot = useMotionValue(restFor(items.length))
  const spring = useSpring(rot, { stiffness: 210, damping: 30, mass: 0.9 })
  const shown = reduce ? rot : spring

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => setWidth(el.clientWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Al cambiar de categoría: platos centrados y sin barrido desde la anterior.
  useEffect(() => {
    const rest = restFor(items.length)
    rot.set(rest)
    spring.jump(rest)
    setSelected(Math.max(0, Math.ceil(rest)) % items.length)
  }, [catIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = (step) => rot.set(clampRot(snap(rot.get()) + step, items.length))

  const onPan = (_, info) => {
    rot.set(clampRot(rot.get() - info.delta.x / layout.spacing, items.length))
  }

  const onPanEnd = (_, info) => {
    const momentum = reduce ? 0 : (-info.velocity.x / layout.spacing) * 0.22
    rot.set(clampRot(snap(rot.get() + momentum), items.length))
  }

  // Un plato que recibe el foco con el teclado nunca queda tapado ni fuera.
  const onFocusCard = (index) => {
    const d = index - rot.get()
    if (Math.abs(d) < 0.6 || Math.abs(d) > 2.6) {
      rot.set(clampRot(index - 1.5, items.length))
    }
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    }
  }

  const dish = items[selected] ?? items[0]
  const photoKey = CATEGORY_PHOTO[category.id]

  return (
    <section className="relative overflow-hidden bg-night-950 py-section text-cream-50">
      <div className="mx-auto max-w-page px-gutter">
        <div className="max-w-2xl">
          <Eyebrow className="mb-5">02 — La carta</Eyebrow>
          <h2 className="font-display text-h3 text-cream-50">{title}</h2>
          {description && (
            <p className="mt-5 text-body leading-relaxed text-cream-200 sm:text-lg">{description}</p>
          )}
        </div>

        {/* Categorías */}
        <nav aria-label="Categorías de la carta" className="no-scrollbar -mx-gutter mt-10 overflow-x-auto px-gutter">
          <ul className="mx-auto flex w-max gap-1 border border-cream-100/15 p-1">
            {menu.map((cat, i) => (
              <li key={cat.id}>
                <button
                  type="button"
                  aria-pressed={i === catIndex}
                  onClick={() => setCatIndex(i)}
                  // El anillo de foco se pinta fuera del botón, sobre negro: aunque
                  // la pestaña activa sea clara, el foco usa el color para oscuro.
                  className={`flex min-h-11 items-center whitespace-nowrap px-4 text-meta font-medium transition-colors duration-200 [--focus-ring:var(--color-focus-on-dark)] ${
                    i === catIndex
                      ? 'bg-cream-50 text-ink'
                      : 'text-cream-200 hover:text-cream-50'
                  }`}
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Escenario 3D */}
      <div
        ref={stageRef}
        role="group"
        aria-roledescription="carrusel"
        aria-label={`Platos de ${category.name}. Arrastra o usa las flechas.`}
        onKeyDown={onKeyDown}
        className="relative mt-8 select-none"
        style={{ height: layout.stageH }}
      >
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-hero text-cream-50/[0.06]"
        >
          AMBAR
        </p>

        <motion.div
          onPan={onPan}
          onPanEnd={onPanEnd}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'pan-y', perspective: 1100 }}
        >
          <motion.div
            key={category.id}
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute inset-x-0 top-0 ${layout.small ? 'bottom-14' : 'bottom-0'}`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Foto de la categoría, en el centro y por delante. */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 border border-cream-100/15"
              style={{
                width: layout.photoW,
                height: layout.photoH,
                marginLeft: -layout.photoW / 2,
                marginTop: -layout.photoH / 2,
                transform: 'translateZ(0px)',
              }}
            >
              <Photo
                photoKey={photoKey}
                ratio="h-full"
                className="h-full"
                title={category.name}
                note="Pídelo en Ambar"
                sizes={layout.small ? '150px' : '300px'}
              />
            </div>

            {items.map((item, i) => (
              <DishCard
                key={`${item.name}-${i}`}
                item={item}
                index={i}
                total={items.length}
                rot={shown}
                layout={layout}
                selected={i === selected}
                onSelect={setSelected}
                onFocusCard={onFocusCard}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* Móvil: flechas debajo, sin tapar los platos. Escritorio: a los lados. */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-3 sm:static">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Platos anteriores"
            className="grid h-11 w-11 place-items-center border border-cream-100/30 bg-night-950/70 text-cream-50 hover:border-gold-400 sm:absolute sm:left-8 sm:top-1/2 sm:-translate-y-1/2"
          >
            <Icon name="arrow" className="h-5 w-5 rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Platos siguientes"
            className="grid h-11 w-11 place-items-center border border-cream-100/30 bg-night-950/70 text-cream-50 hover:border-gold-400 sm:absolute sm:right-8 sm:top-1/2 sm:-translate-y-1/2"
          >
            <Icon name="arrow" className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Ficha del plato elegido */}
      <div className="mx-auto mt-8 max-w-page px-gutter">
        <div
          aria-live="polite"
          className="mx-auto grid max-w-4xl gap-5 border border-cream-100/20 bg-night-900 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:p-6"
        >
          <div className="min-w-0">
            <p className="text-label text-cream-300">{category.name}</p>
            <h3 className="mt-1 text-title font-semibold text-cream-50">{dish.name}</h3>
            {dish.description && (
              <p className="mt-1 text-body-sm text-cream-200">{dish.description}</p>
            )}
            {(dish.tags?.length > 0 || category.menuExtra) && (
              <p className="mt-3 flex flex-wrap gap-2">
                {dish.tags
                  ?.filter((tag) => TAG_LABEL[tag])
                  .map((tag) => (
                    <span key={tag} className="border border-gold-500/50 px-2 py-0.5 text-label text-gold-300">
                      {TAG_LABEL[tag]}
                    </span>
                  ))}
                {category.menuExtra && (
                  <span className="border border-cream-100/25 px-2 py-0.5 text-label text-cream-200">
                    {category.menuExtra}
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {dish.variants?.length ? (
              <ul className="flex flex-wrap gap-2">
                {dish.variants.map((variant) => (
                  <li
                    key={variant.label}
                    className="border border-cream-100/25 px-3 py-1.5 text-meta text-cream-100"
                  >
                    {variant.label} ·{' '}
                    <span className="tnum font-semibold text-gold-400">{formatPrice(variant.price)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="tnum font-display text-h4 text-gold-400">{priceOf(dish)}</p>
            )}
            <div className="flex flex-wrap gap-3">
              <a
                href={telHref}
                className="inline-flex min-h-12 items-center gap-2 rounded-ui bg-gold-500 px-5 text-meta font-semibold text-night-950 hover:bg-gold-400"
              >
                <Icon name="phone" className="h-4 w-4" />
                Pedir
              </a>
              <Link
                to={`/carta#${category.id}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-ui border border-cream-50/40 px-5 text-meta font-semibold text-cream-50 hover:border-gold-400 hover:text-gold-300"
              >
                En la carta
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
