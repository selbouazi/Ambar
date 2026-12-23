import Reveal from './Reveal'
import Photo from './Photo'
import { StarMotif, StarPattern } from './Ornament'
import { formatPrice, priceOf } from '../data/menu'
import { textoAlergenos } from '../data/alergenos'
import { hasPhoto } from '../data/photos'
import { platosAr } from '../data/ui.ar'
import { useLang, useT } from '../i18n'

const TAG_LABEL = {
  'solo-viernes': ['Solo viernes', 'Només divendres'],
  'menu-2': ['Menú +2 €', 'Menú +2 €'],
  'por-persona': ['Por persona', 'Per persona'],
  'a-consultar': ['A consultar', 'A consultar'],
}

function Tags({ tags }) {
  const t = useT()
  const visible = (tags || []).filter((tag) => tag !== 'a-consultar')
  if (!visible.length) return null
  return (
    <span className="flex flex-wrap gap-1.5">
      {visible.map((tag) => (
        <span
          key={tag}
          className="whitespace-nowrap rounded-full bg-amber-400 px-2.5 py-0.5 text-[12px] font-semibold text-terra-900"
        >
          {TAG_LABEL[tag] ? t(...TAG_LABEL[tag]) : tag}
        </span>
      ))}
    </span>
  )
}

/** Precio en píldora terracota: se encuentra de un vistazo. */
function Price({ children }) {
  return (
    <span className="tnum shrink-0 whitespace-nowrap rounded-full bg-terra-800 px-3 py-1.5 text-[15px] font-semibold leading-none text-amber-300">
      {children}
    </span>
  )
}

/**
 * Mientras un plato no tiene foto propia: azulejo de la casa, en tres tonos
 * que se alternan para que la carta no se vea repetida. Decorativo; el nombre
 * del plato va debajo, en texto.
 */
const AZULEJOS = [
  { fondo: 'bg-terra-800', trama: 'text-amber-300', estrella: 'text-amber-400', tile: 90 },
  { fondo: 'bg-amber-400', trama: 'text-terra-800', estrella: 'text-terra-800', tile: 70 },
  { fondo: 'bg-terra-900', trama: 'text-amber-300', estrella: 'text-amber-300', tile: 120 },
]

function SinFoto({ index }) {
  const a = AZULEJOS[index % AZULEJOS.length]
  return (
    <div aria-hidden="true" className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden ${a.fondo}`}>
      <StarPattern className={`pointer-events-none absolute inset-0 h-full w-full opacity-[0.16] ${a.trama}`} tile={a.tile} />
      <span className={`relative grid h-20 w-20 place-items-center rounded-full border border-current ${a.estrella}`}>
        <StarMotif className="h-11 w-11" filled />
      </span>
    </div>
  )
}

/** «Alérgenos: gluten, lácteos.», solo si el plato los tiene puestos en el panel. */
function Alergenos({ lista }) {
  const lang = useLang()
  const texto = textoAlergenos(lista, lang)
  if (!texto) return null
  return <p className="text-[13px] leading-snug text-ink-soft">{texto}</p>
}

function DishCard({ item, index }) {
  const t = useT()
  const conFoto = item.photo && hasPhoto(item.photo)
  return (
    <li className="sube flex flex-col overflow-hidden rounded-[6px] border border-terra-700/15 bg-paper shadow-carta">
      {conFoto ? (
        <div className="relative">
          <Photo
            photoKey={item.photo}
            alt=""
            ratio="4/3"
            sizes="(min-width: 1024px) 18rem, (min-width: 640px) 30vw, 46vw"
          />
          {item.photoPending && (
            <span className="absolute inset-0 grid place-items-center bg-terra-900/35">
              <span
                aria-hidden="true"
                className="grid h-16 w-16 place-items-center rounded-full bg-amber-400 font-display text-[2.5rem] leading-none text-terra-900 sm:h-20 sm:w-20 sm:text-[3rem]"
              >
                ?
              </span>
              <span className="sr-only">{t('Foto por confirmar', 'Foto per confirmar')}</span>
            </span>
          )}
        </div>
      ) : (
        <SinFoto index={index} />
      )}
      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        <h3 className="text-[16px] font-semibold leading-snug text-ink sm:text-[17px]">{item.name}</h3>
        <Tags tags={item.tags} />
        {item.description && <p className="text-[14px] leading-relaxed text-ink-mute">{item.description}</p>}
        <Alergenos lista={item.allergens} />
        {item.variants?.length ? (
          <ul className="mt-auto space-y-1.5 pt-1">
            {item.variants.map((variant) => (
              <li key={variant.label} className="flex items-center justify-between gap-2">
                <span className="text-[14px] text-ink-soft">{variant.label}</span>
                <Price>{formatPrice(variant.price)}</Price>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-auto pt-1">
            <Price>{t(priceOf(item))}</Price>
          </div>
        )}
      </div>
    </li>
  )
}

/** Una categoría de la carta: cabecera con adorno y cada plato en su tarjeta, con foto y precio. */
export default function MenuCategory({ category, headingId }) {
  const t = useT()
  const lang = useLang()
  return (
    <section id={category.id} aria-labelledby={headingId} className="scroll-mt-40">
      <Reveal>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <StarMotif className="h-6 w-6 shrink-0 text-terra-700" filled />
          <h2
            id={headingId}
            className="font-display text-[clamp(2rem,4vw,2.9rem)] leading-[1.05] tracking-[-0.01em] text-terra-800"
          >
            {category.name}
          </h2>
          <span className="tnum ms-auto rounded-full border border-terra-700/25 px-3 py-1 text-[13px] font-medium text-terra-800">
            {lang === 'ar'
              ? platosAr(category.items.length)
              : `${category.items.length} ${category.items.length === 1 ? t('plato', 'plat') : t('platos', 'plats')}`}
          </span>
        </div>
        <div aria-hidden="true" className="mt-4 flex items-center gap-3 text-amber-500">
          <span className="h-px flex-1 bg-terra-700/20" />
          <StarMotif className="h-3 w-3" />
          <StarMotif className="h-4 w-4" filled />
          <StarMotif className="h-3 w-3" />
          <span className="h-px flex-1 bg-terra-700/20" />
        </div>
      </Reveal>

      {(category.intro || category.note || category.menuExtra) && (
        <div className="mt-5 flex flex-wrap items-center gap-3 text-[15px] leading-relaxed text-ink-soft">
          {category.intro && <p>{category.intro}</p>}
          {category.note && <p>{category.note}</p>}
          {category.menuExtra && (
            <p className="rounded-full bg-terra-800 px-4 py-1.5 text-[13px] font-semibold text-amber-300">
              {category.menuExtra}
            </p>
          )}
        </div>
      )}

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {category.items.map((item, index) => (
          <DishCard key={`${item.name}-${index}`} item={item} index={index} />
        ))}
      </ul>
    </section>
  )
}
