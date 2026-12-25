import { defineArrayMember, defineField, defineType } from 'sanity'

/** Una sección de la carta (Entrantes, Tacos, Pizzas…) con sus platos. */
export const categoria = defineType({
  name: 'categoria',
  title: 'Sección de la carta',
  type: 'document',
  icon: () => '📋',
  fieldsets: [
    {
      name: 'traducciones',
      title: 'Traducciones (opcional)',
      description:
        'Si las dejas vacías, la web usa las traducciones que ya tiene; si el texto es nuevo, sale en castellano.',
      options: { collapsible: true, collapsed: true },
    },
  ],
  orderings: [{ title: 'Orden de la carta', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }],
  fields: [
    defineField({
      name: 'nombre',
      title: 'Nombre',
      type: 'string',
      validation: (regla) => regla.required().error('Pon el nombre de la sección'),
    }),
    defineField({
      name: 'platos',
      title: 'Platos',
      type: 'array',
      description: 'Arrastra los platos para cambiar el orden en que salen.',
      of: [defineArrayMember({ type: 'plato' })],
    }),
    defineField({
      name: 'orden',
      title: 'Orden',
      type: 'number',
      description: 'Las secciones salen de menor a mayor: 10, 20, 30… Para meter una en medio, usa 15.',
      validation: (regla) => regla.required().error('Pon un número de orden'),
    }),
    defineField({
      name: 'nota',
      title: 'Nota',
      type: 'string',
      description: 'Sale debajo del título. Por ejemplo, los ingredientes de las pizzas.',
    }),
    defineField({
      name: 'extraMenu',
      title: 'Suplemento de menú',
      type: 'string',
      description: 'Por ejemplo: «Menú: bebida + patatas, +2 €».',
    }),
    defineField({ name: 'intro', title: 'Texto de entrada', type: 'text', rows: 2 }),
    defineField({
      name: 'identificador',
      title: 'Identificador',
      type: 'slug',
      description: 'Va en la dirección de la web (/carta#tacos). Mejor no cambiarlo.',
      options: { source: 'nombre' },
      validation: (regla) => regla.required().error('Pulsa «Generar»'),
    }),
    defineField({ name: 'nombreCa', title: 'Nombre en catalán', type: 'string', fieldset: 'traducciones' }),
    defineField({ name: 'nombreAr', title: 'Nombre en árabe', type: 'string', fieldset: 'traducciones' }),
    defineField({ name: 'notaCa', title: 'Nota en catalán', type: 'string', fieldset: 'traducciones' }),
    defineField({ name: 'notaAr', title: 'Nota en árabe', type: 'string', fieldset: 'traducciones' }),
    defineField({
      name: 'extraMenuCa',
      title: 'Suplemento de menú en catalán',
      type: 'string',
      fieldset: 'traducciones',
    }),
    defineField({
      name: 'extraMenuAr',
      title: 'Suplemento de menú en árabe',
      type: 'string',
      fieldset: 'traducciones',
    }),
    defineField({
      name: 'introCa',
      title: 'Texto de entrada en catalán',
      type: 'text',
      rows: 2,
      fieldset: 'traducciones',
    }),
    defineField({
      name: 'introAr',
      title: 'Texto de entrada en árabe',
      type: 'text',
      rows: 2,
      fieldset: 'traducciones',
    }),
  ],
  preview: {
    select: { title: 'nombre', platos: 'platos', orden: 'orden' },
    prepare: ({ title, platos, orden }) => ({
      title,
      subtitle: `${(platos ?? []).length} platos · orden ${orden ?? '?'}`,
    }),
  },
})
