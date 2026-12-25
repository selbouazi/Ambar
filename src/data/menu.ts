/**
 * La carta del restaurante. Se edita en el panel: al compilar, scripts/cms.mjs
 * escribe menu.json. Si el panel no responde, se usa el menu.json que hay.
 * Este archivo pone los tipos y da formato a los precios.
 */
import data from './menu.json'
import type { Alergeno } from './alergenos'

export type MenuTag = 'solo-viernes' | 'menu-2' | 'por-persona' | 'a-consultar'

/** Un tamaño o una opción con su precio: «1 persona, 8 €». */
export interface MenuVariant {
  label: string
  price: number
}

export interface MenuItem {
  name: string
  description?: string
  /** En euros. Sin precio ni variantes, sale «Consultar». */
  price?: number
  variants?: MenuVariant[]
  pricePending?: boolean
  tags?: MenuTag[]
  /** Clave de photo-specs.json. */
  photo?: string
  /** Alérgenos que lleva (los 14 de la UE). */
  allergens?: Alergeno[]
  /** Oculto en la web (por ejemplo, si se ha acabado): no sale en ningún sitio. */
  hidden?: boolean
  /** Traducciones del panel; si faltan, se usan las de menu.ca.ts y menu.ar.ts. */
  nameCa?: string
  nameAr?: string
  descriptionCa?: string
  descriptionAr?: string
}

export interface MenuCategory {
  id: string
  name: string
  intro?: string
  note?: string
  menuExtra?: string
  nameCa?: string
  nameAr?: string
  introCa?: string
  introAr?: string
  noteCa?: string
  noteAr?: string
  menuExtraCa?: string
  menuExtraAr?: string
  items: MenuItem[]
}

/** La carta sin los platos ocultos, ni las categorías que se quedan vacías. */
export const menu = (data.categories as MenuCategory[])
  .map((category) => ({ ...category, items: category.items.filter((item) => !item.hidden) }))
  .filter((category) => category.items.length > 0)

/** Formatea un precio al estilo español: 7 → "7 €", 3.5 → "3,50 €". */
export function formatPrice(value: number): string {
  const hasCents = Math.round(value * 100) % 100 !== 0
  return `${value.toFixed(hasCents ? 2 : 0).replace('.', ',')} €`
}

/** Precio de un plato sin variantes: «7 €» o «Consultar». */
export function priceOf(item: MenuItem): string {
  return item.pricePending || typeof item.price !== 'number' ? 'Consultar' : formatPrice(item.price)
}

/** Precio en corto: con variantes, «desde» la más barata. `t` traduce al idioma de la página. */
export function precioCorto(item: MenuItem, t: (es: string, ca?: string) => string): string {
  if (!item.variants?.length) return t(priceOf(item))
  return `${t('desde', 'des de')} ${formatPrice(Math.min(...item.variants.map((v) => v.price)))}`
}

/** El cuscús: el plato que solo se sirve los viernes. */
export const platoDelViernes = (carta: MenuCategory[] = menu): MenuItem | undefined =>
  carta.flatMap((category) => category.items).find((item) => item.tags?.includes('solo-viernes'))

/** Los precios del cuscús para las preguntas frecuentes: «pollo, 7 €; ternera, 8 €». Vacío si no tiene. */
export function preciosCuscus(carta: MenuCategory[] = menu, entre = ', ', tras = '; '): string {
  const plato = platoDelViernes(carta)
  if (!plato || plato.pricePending) return ''
  if (typeof plato.price === 'number') return formatPrice(plato.price)
  return (plato.variants ?? []).map((v) => `${v.label.toLowerCase()}${entre}${formatPrice(v.price)}`).join(tras)
}
