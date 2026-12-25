import { menu, type MenuCategory, type MenuItem } from './menu'

interface Traducciones {
  /** Cómo acaban los campos traducidos en el panel: `nameCa`, `nameAr`… */
  sufijo: 'Ca' | 'Ar'
  /** Textos de las secciones, por su original en castellano. */
  categorias: Record<string, string>
  /** Platos, descripciones y tamaños, por su original en castellano. */
  textos: Record<string, string>
}

/**
 * La carta en otro idioma. Cada texto se busca primero en el panel, luego en
 * la lista de traducciones y, si no está en ningún sitio, sale en castellano.
 * Las listas van por el texto original: si el dueño lo cambia, deja de salir la
 * traducción vieja, que ya no diría lo mismo (otro precio, por ejemplo).
 */
export function traducirCarta({ sufijo, categorias, textos }: Traducciones): MenuCategory[] {
  const delPanel = (origen: object, campo: string) =>
    (origen as Record<string, string | undefined>)[`${campo}${sufijo}`]

  const plato = (item: MenuItem): MenuItem => ({
    ...item,
    name: delPanel(item, 'name') || textos[item.name] || item.name,
    description: delPanel(item, 'description') || (item.description && (textos[item.description] ?? item.description)),
    variants: item.variants?.map((v) => ({ ...v, label: textos[v.label] ?? v.label })),
  })

  const texto = (categoria: MenuCategory, campo: 'name' | 'intro' | 'note' | 'menuExtra') => {
    const original = categoria[campo]
    return original && (delPanel(categoria, campo) || categorias[original] || original)
  }

  return menu.map((categoria) => ({
    ...categoria,
    name: texto(categoria, 'name') ?? categoria.name,
    intro: texto(categoria, 'intro'),
    note: texto(categoria, 'note'),
    menuExtra: texto(categoria, 'menuExtra'),
    items: categoria.items.map(plato),
  }))
}
