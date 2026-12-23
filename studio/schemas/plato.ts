import { defineArrayMember, defineField, defineType } from 'sanity'
import { ALERGENOS } from './alergenos'

/** 7 → «7 €», 5.5 → «5,50 €». */
const euros = (n?: number) =>
  typeof n === 'number' ? `${n.toFixed(Math.round(n * 100) % 100 ? 2 : 0).replace('.', ',')} €` : ''

interface Variante {
  etiqueta?: string
  precio?: number
}

/** Un plato de la carta. Va dentro de su sección. */
export const plato = defineType({
  name: 'plato',
  title: 'Plato',
  type: 'object',
  fieldsets: [
    {
      name: 'traducciones',
      title: 'Traducciones (opcional)',
      description:
        'Si las dejas vacías, la web usa las traducciones que ya tiene. Un plato nuevo sin traducción sale en castellano. Si cambias el nombre en castellano, cambia o borra también estas.',
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: 'nombre',
      title: 'Nombre',
      type: 'string',
      validation: (regla) => regla.required().error('Pon el nombre del plato'),
    }),
    defineField({
      name: 'precio',
      title: 'Precio (€)',
      type: 'number',
      description: 'Por ejemplo 7 o 5,5. Déjalo vacío si tiene tamaños o si el precio es a consultar.',
      validation: (regla) =>
        regla
          .min(0)
          .precision(2)
          .custom((precio, { parent }) => {
            const p = parent as { variantes?: unknown[]; consultar?: boolean } | undefined
            return typeof precio === 'number' || p?.variantes?.length || p?.consultar
              ? true
              : 'Pon un precio, unos tamaños o marca «Precio a consultar»'
          }),
    }),
    defineField({
      name: 'variantes',
      title: 'Tamaños o raciones',
      type: 'array',
      description: 'Por ejemplo «1 persona» y «2 personas», cada uno con su precio.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'variante',
          title: 'Tamaño',
          fields: [
            defineField({
              name: 'etiqueta',
              title: 'Nombre',
              type: 'string',
              validation: (regla) => regla.required().error('Pon el nombre, por ejemplo «2 personas»'),
            }),
            defineField({
              name: 'precio',
              title: 'Precio (€)',
              type: 'number',
              validation: (regla) => regla.required().error('Pon el precio').min(0).precision(2),
            }),
          ],
          preview: {
            select: { title: 'etiqueta', precio: 'precio' },
            prepare: ({ title, precio }) => ({ title, subtitle: euros(precio) }),
          },
        }),
      ],
    }),
    defineField({
      name: 'consultar',
      title: 'Precio a consultar',
      type: 'boolean',
      description: 'En la web sale «Consultar» en lugar del precio.',
      initialValue: false,
    }),
    defineField({ name: 'descripcion', title: 'Descripción', type: 'text', rows: 2 }),
    defineField({
      name: 'foto',
      title: 'Foto',
      type: 'image',
      options: { hotspot: true },
      description: 'Después de subirla, toca el lápiz y marca el centro del plato para que no se corte.',
    }),
    defineField({
      name: 'fotoPorConfirmar',
      title: 'Foto por confirmar',
      type: 'boolean',
      description: 'Pone un «?» encima: para cuando la foto no es exactamente de este plato.',
      initialValue: false,
      hidden: ({ parent }) => !parent?.foto,
    }),
    defineField({
      name: 'etiquetas',
      title: 'Etiquetas',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: {
        list: [
          { title: 'Solo los viernes', value: 'solo-viernes' },
          { title: 'Menú +2 €', value: 'menu-2' },
          { title: 'Precio por persona', value: 'por-persona' },
        ],
        layout: 'grid',
      },
    }),
    defineField({
      name: 'alergenos',
      title: 'Alérgenos',
      type: 'array',
      description: 'Los que lleva el plato. Salen debajo del nombre, en la carta.',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: ALERGENOS, layout: 'grid' },
    }),
    defineField({
      name: 'oculto',
      title: 'Ocultar en la web',
      type: 'boolean',
      description: 'Por ejemplo, si se ha acabado. No se borra: lo vuelves a enseñar cuando quieras.',
      initialValue: false,
    }),
    defineField({ name: 'nombreCa', title: 'Nombre en catalán', type: 'string', fieldset: 'traducciones' }),
    defineField({ name: 'nombreAr', title: 'Nombre en árabe', type: 'string', fieldset: 'traducciones' }),
    defineField({
      name: 'descripcionCa',
      title: 'Descripción en catalán',
      type: 'text',
      rows: 2,
      fieldset: 'traducciones',
    }),
    defineField({
      name: 'descripcionAr',
      title: 'Descripción en árabe',
      type: 'text',
      rows: 2,
      fieldset: 'traducciones',
    }),
  ],
  preview: {
    select: {
      nombre: 'nombre',
      precio: 'precio',
      variantes: 'variantes',
      consultar: 'consultar',
      oculto: 'oculto',
      foto: 'foto',
    },
    prepare: ({ nombre, precio, variantes, consultar, oculto, foto }) => {
      const precioTexto = consultar
        ? 'Consultar'
        : typeof precio === 'number'
          ? euros(precio)
          : ((variantes ?? []) as Variante[]).map((v) => `${v.etiqueta ?? '?'}: ${euros(v.precio)}`).join(' · ')
      return {
        title: `${oculto ? '🚫 ' : ''}${nombre ?? 'Plato sin nombre'}`,
        subtitle: [precioTexto, oculto ? 'oculto en la web' : ''].filter(Boolean).join(' · '),
        media: foto,
      }
    },
  },
})
