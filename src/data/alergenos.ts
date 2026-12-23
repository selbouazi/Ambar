/**
 * Los 14 alérgenos que hay que declarar en la UE (Reglamento 1169/2011).
 * El panel (studio/schemas/alergenos.ts) usa los mismos identificadores: si
 * cambias uno aquí, cámbialo también allí.
 */
export const ALERGENOS = {
  gluten: { es: 'gluten', ca: 'gluten', ar: 'الغلوتين' },
  crustaceos: { es: 'crustáceos', ca: 'crustacis', ar: 'القشريات' },
  huevo: { es: 'huevo', ca: 'ou', ar: 'البيض' },
  pescado: { es: 'pescado', ca: 'peix', ar: 'السمك' },
  cacahuetes: { es: 'cacahuetes', ca: 'cacauets', ar: 'الكاوكاو' },
  soja: { es: 'soja', ca: 'soja', ar: 'الصوجا' },
  lacteos: { es: 'lácteos', ca: 'làctics', ar: 'الحليب ومشتقاته' },
  'frutos-cascara': { es: 'frutos de cáscara', ca: 'fruits de closca', ar: 'الفواكه الجافة' },
  apio: { es: 'apio', ca: 'api', ar: 'الكرافس' },
  mostaza: { es: 'mostaza', ca: 'mostassa', ar: 'الخردل' },
  sesamo: { es: 'sésamo', ca: 'sèsam', ar: 'الجلجلان' },
  sulfitos: { es: 'sulfitos', ca: 'sulfits', ar: 'الكبريتيت' },
  altramuces: { es: 'altramuces', ca: 'tramussos', ar: 'الترمس' },
  moluscos: { es: 'moluscos', ca: 'mol·luscs', ar: 'الرخويات' },
} as const

export type Alergeno = keyof typeof ALERGENOS

/** «Alérgenos: gluten, lácteos.» en el idioma de la página. */
export function textoAlergenos(lista: readonly string[] | undefined, lang: 'es' | 'ca' | 'ar' = 'es'): string | null {
  const nombres = (lista ?? []).flatMap((id) => {
    const a = ALERGENOS[id as Alergeno]
    return a ? [a[lang]] : []
  })
  if (!nombres.length) return null
  const titulo = { es: 'Alérgenos', ca: 'Al·lèrgens', ar: 'مسببات الحساسية' }[lang]
  return `${titulo}: ${nombres.join(lang === 'ar' ? '، ' : ', ')}.`
}
