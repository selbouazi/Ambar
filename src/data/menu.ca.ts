/**
 * Carta en catalán: solo los textos. Precios, platos y orden salen de
 * menu.json; aquí se traduce cada texto por su original en castellano.
 * PENDIENTE: revisión del catalán por el titular.
 */
import { menu, starDishes, type MenuCategory, type MenuItem } from './menu'

/**
 * Textos de las categorías, por su original en castellano, igual que los
 * platos. Si en el panel cambia el texto en castellano y no se escribe la
 * traducción, sale en castellano: mejor eso que una traducción que ya no dice
 * lo mismo (un precio viejo, por ejemplo).
 */
const CATEGORIAS: Record<string, string> = {
  Entrantes: 'Entrants',
  Platos: 'Plats',
  'Platos combinados': 'Plats combinats',
  'Con ensalada y patatas fritas.': 'Amb amanida i patates fregides.',
  Tacos: 'Tacos',
  Hamburguesas: 'Hamburgueses',
  Bocadillos: 'Entrepans',
  'Menú: bebida + patatas, +2 €': 'Menú: beguda + patates, +2 €',
  Pizzas: 'Pizzes',
  'Ingredientes: gambas y atún, pollo, carne picada o 4 quesos.':
    'Ingredients: gambes i tonyina, pollastre, carn picada o 4 formatges.',
  'Pescado y marisco': 'Peix i marisc',
  Batidos: 'Batuts',
  Bebidas: 'Begudes',
}

const TEXTOS: Record<string, string> = {
  'Patatas bravas': 'Patates braves',
  Nuggets: 'Nuggets',
  'Croquetas / Fingers': 'Croquetes / Fingers',
  'Alitas de pollo': 'Aletes de pollastre',
  'Ensalada marroquí': 'Amanida marroquina',
  'Pinchitos de carne / pollo / hígado': 'Broquetes de carn / pollastre / fetge',
  'Tajín de carne': 'Tagine de carn',
  'Tajín de pollo': 'Tagine de pollastre',
  'Tajín de cordero': 'Tagine de xai',
  'Carne picada con salsa': 'Carn picada amb salsa',
  'Callos con garbanzos': 'Callos amb cigrons',
  'Pollo a la brasa': 'Pollastre a la brasa',
  'Patas de vaca': 'Peus de vedella',
  'Carne picada en brasa con ensalada': 'Carn picada a la brasa amb amanida',
  'Salchichas en brasa con ensalada': 'Salsitxes a la brasa amb amanida',
  'Bistec en brasa con ensalada': 'Bistec a la brasa amb amanida',
  'Cuscús (los viernes)': 'Cuscús (els divendres)',
  'Pinchitos de pollo': 'Broquetes de pollastre',
  'Carne picada': 'Carn picada',
  'Pinchitos de ternera': 'Broquetes de vedella',
  Salchichas: 'Salsitxes',
  'Pollo asado entero': 'Pollastre rostit sencer',
  'Pollo asado 1/2': 'Pollastre rostit 1/2',
  Pollo: 'Pollastre',
  Ternera: 'Vedella',
  Mixto: 'Mixt',
  'Marisco (gamba y calamar)': 'Marisc (gamba i calamar)',
  'Pollo · Carne picada': 'Pollastre · Carn picada',
  Doble: 'Doble',
  'Pechuga de pollo': 'Pit de pollastre',
  Vegetal: 'Vegetal',
  'Pizza pequeña': 'Pizza petita',
  'Pizza mediana': 'Pizza mitjana',
  'Lubina a la plancha': 'Llobarro a la planxa',
  'Dorada a la plancha': 'Orada a la planxa',
  Fritura: 'Fregit de peix',
  'Gamba a la plancha (1/2 kg)': 'Gamba a la planxa (1/2 kg)',
  'Paella de marisco': 'Paella de marisc',
  'Sardinas o boquerones fritos': 'Sardines o seitons fregits',
  'Sopa de marisco': 'Sopa de marisc',
  'Batido de aguacate': 'Batut d’alvocat',
  'Batido de plátano con leche': 'Batut de plàtan amb llet',
  'Zumo de naranja natural': 'Suc de taronja natural',
  Za3za3: 'Za3za3',
  'Batido de fruta con frutos secos.': 'Batut de fruita amb fruits secs.',
  'Té verde': 'Te verd',
  'Café con leche': 'Cafè amb llet',
  'Café solo': 'Cafè sol',
  Cortado: 'Tallat',
  Latas: 'Llaunes',
  Energéticas: 'Begudes energètiques',
  'Agua pequeña': 'Aigua petita',
  'Agua grande': 'Aigua gran',
  '1 persona': '1 persona',
  '2 personas': '2 persones',
}

const tr = (texto?: string) => (texto ? (TEXTOS[texto] ?? texto) : texto)

// Primero la traducción escrita en el panel; si no hay, la de esta lista.
const traducirPlato = (item: MenuItem): MenuItem => ({
  ...item,
  name: item.nameCa || (tr(item.name) as string),
  description: item.descriptionCa || tr(item.description),
  variants: item.variants?.map((v) => ({ ...v, label: tr(v.label) as string })),
})

export const menuCa: MenuCategory[] = menu.map((categoria) => {
  // Cada texto: el del panel; si no, el de la lista; y si tampoco, el castellano.
  const texto = (campo: 'name' | 'intro' | 'note' | 'menuExtra') => {
    const original = categoria[campo]
    if (!original) return undefined
    const delPanel = (categoria as unknown as Record<string, string | undefined>)[`${campo}Ca`]
    return delPanel || CATEGORIAS[original] || original
  }
  return {
    ...categoria,
    name: texto('name') as string,
    intro: texto('intro'),
    note: texto('note'),
    menuExtra: texto('menuExtra'),
    items: categoria.items.map(traducirPlato),
  }
})

const DESTACADOS: Record<string, { name: string; detail: string; priceLabel?: string }> = {
  Tajín: { name: 'Tagine', detail: 'De pollastre o de carn, a foc lent i servit al seu recipient de fang.' },
  Cuscús: {
    name: 'Cuscús',
    detail: 'Només se serveix els divendres. És un dels plats que més surten a les ressenyes.',
  },
  'Lubina a la plancha': {
    name: 'Llobarro a la planxa',
    detail: 'Peix sencer, fet al moment i servit amb guarnició.',
  },
  'Paella de marisco': {
    name: 'Paella de marisc',
    detail: 'Per a una o dues persones, amb marisc fresc.',
    priceLabel: 'des de 8 €',
  },
}

export const starDishesCa = starDishes.map((plato) => ({ ...plato, ...DESTACADOS[plato.name] }))
