/**
 * Carta en árabe: solo los textos. Precios, platos y orden salen de
 * menu.json; aquí se traduce cada texto por su original en castellano.
 * Un plato nuevo sin traducir aparece en castellano hasta añadirlo aquí.
 * PENDIENTE: revisión del árabe por el titular.
 */
import { menu, starDishes, type MenuCategory, type MenuItem } from './menu'

// Sin «+2 €»: en un texto de derecha a izquierda el signo cambia de lado.
const MENU_EXTRA = 'وجبة: مشروب + بطاطس، بزيادة 2 €'

/**
 * Textos de las categorías, por su original en castellano, igual que los
 * platos. Si en el panel cambia el texto en castellano y no se escribe la
 * traducción, sale en castellano: mejor eso que una traducción que ya no dice
 * lo mismo (un precio viejo, por ejemplo).
 */
const CATEGORIAS: Record<string, string> = {
  Entrantes: 'المقبلات',
  Platos: 'الأطباق',
  'Platos combinados': 'الأطباق المشكّلة',
  'Con ensalada y patatas fritas.': 'مع سلطة وبطاطس مقلية.',
  Tacos: 'تاكوس',
  Hamburguesas: 'برغر',
  Bocadillos: 'سندويشات',
  'Menú: bebida + patatas, +2 €': MENU_EXTRA,
  Pizzas: 'بيتزا',
  'Ingredientes: gambas y atún, pollo, carne picada o 4 quesos.':
    'المكونات: قمرون وتونة، أو دجاج، أو لحم مفروم (كفتة)، أو 4 أجبان.',
  'Pescado y marisco': 'الأسماك والمأكولات البحرية',
  Batidos: 'العصائر المخفوقة',
  Bebidas: 'المشروبات',
}

const TEXTOS: Record<string, string> = {
  'Patatas bravas': 'بطاطس حارّة (برافاس)',
  Nuggets: 'ناغتس',
  'Croquetas / Fingers': 'كروكيت / أصابع دجاج',
  'Alitas de pollo': 'أجنحة دجاج',
  'Ensalada marroquí': 'سلطة مغربية',
  'Pinchitos de carne / pollo / hígado': 'أسياخ لحم / دجاج / كبدة',
  'Tajín de carne': 'طاجين باللحم',
  'Tajín de pollo': 'طاجين بالدجاج',
  'Tajín de cordero': 'طاجين بلحم الغنم',
  'Carne picada con salsa': 'كفتة بالصلصة',
  'Callos con garbanzos': 'كرشة بالحمص',
  'Pollo a la brasa': 'دجاج مشوي على الفحم',
  'Patas de vaca': 'كرعين البقر',
  'Carne picada en brasa con ensalada': 'كفتة مشوية على الفحم مع سلطة',
  'Salchichas en brasa con ensalada': 'نقانق مشوية على الفحم مع سلطة',
  'Bistec en brasa con ensalada': 'ستيك مشوي على الفحم مع سلطة',
  'Cuscús (los viernes)': 'كسكس (يوم الجمعة)',
  'Pinchitos de pollo': 'أسياخ دجاج',
  'Carne picada': 'كفتة',
  'Pinchitos de ternera': 'أسياخ لحم العجل',
  Salchichas: 'نقانق',
  'Pollo asado entero': 'دجاجة مشوية كاملة',
  'Pollo asado 1/2': 'نصف دجاجة مشوية',
  Pollo: 'دجاج',
  Ternera: 'لحم عجل',
  Mixto: 'مشكّل',
  'Marisco (gamba y calamar)': 'مأكولات بحرية (قمرون وكلمار)',
  'Pollo · Carne picada': 'دجاج · كفتة',
  Doble: 'دوبل',
  'Pechuga de pollo': 'صدر دجاج',
  Vegetal: 'خضار',
  'Pizza pequeña': 'بيتزا صغيرة',
  'Pizza mediana': 'بيتزا متوسطة',
  'Lubina a la plancha': 'سمك القاروص مشوي على الصفيحة',
  'Dorada a la plancha': 'سمك الدوراد مشوي على الصفيحة',
  Fritura: 'سمك مقلي مشكّل',
  'Gamba a la plancha (1/2 kg)': 'قمرون مشوي على الصفيحة (نصف كيلو)',
  'Paella de marisco': 'باييلا بالمأكولات البحرية',
  'Sardinas o boquerones fritos': 'سردين أو أنشوجة مقلية',
  'Sopa de marisco': 'حساء المأكولات البحرية',
  'Batido de aguacate': 'عصير أفوكادو',
  'Batido de plátano con leche': 'عصير موز بالحليب',
  'Zumo de naranja natural': 'عصير برتقال طبيعي',
  Za3za3: 'زعزع',
  'Batido de fruta con frutos secos.': 'عصير فواكه مخفوق مع مكسرات.',
  'Té verde': 'شاي أخضر',
  'Café con leche': 'قهوة بالحليب',
  'Café solo': 'قهوة سوداء',
  Cortado: 'قهوة مع قليل من الحليب',
  Latas: 'مشروبات معلّبة',
  Energéticas: 'مشروبات الطاقة',
  'Agua pequeña': 'ماء (قنينة صغيرة)',
  'Agua grande': 'ماء (قنينة كبيرة)',
  '1 persona': 'شخص واحد',
  '2 personas': 'شخصان',
}

const tr = (texto?: string) => (texto ? (TEXTOS[texto] ?? texto) : texto)

// Primero la traducción escrita en el panel; si no hay, la de esta lista.
const traducirPlato = (item: MenuItem): MenuItem => ({
  ...item,
  name: item.nameAr || (tr(item.name) as string),
  description: item.descriptionAr || tr(item.description),
  variants: item.variants?.map((v) => ({ ...v, label: tr(v.label) as string })),
})

export const menuAr: MenuCategory[] = menu.map((categoria) => {
  // Cada texto: el del panel; si no, el de la lista; y si tampoco, el castellano.
  const texto = (campo: 'name' | 'intro' | 'note' | 'menuExtra') => {
    const original = categoria[campo]
    if (!original) return undefined
    const delPanel = (categoria as unknown as Record<string, string | undefined>)[`${campo}Ar`]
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
  Tajín: { name: 'طاجين', detail: 'بالدجاج أو باللحم، على نار هادئة ويُقدَّم في إنائه الفخاري.' },
  Cuscús: {
    name: 'كسكس',
    detail: 'يُقدَّم يوم الجمعة فقط. من أكثر الأطباق ذكرًا في التقييمات.',
  },
  'Lubina a la plancha': {
    name: 'سمك القاروص مشوي على الصفيحة',
    detail: 'سمكة كاملة تُحضَّر عند الطلب وتُقدَّم مع طبق جانبي.',
  },
  'Paella de marisco': {
    name: 'باييلا بالمأكولات البحرية',
    detail: 'لشخص أو شخصين، بمأكولات بحرية طازجة.',
    priceLabel: 'ابتداءً من 8 €',
  },
}

export const starDishesAr = starDishes.map((plato) => ({ ...plato, ...DESTACADOS[plato.name] }))
