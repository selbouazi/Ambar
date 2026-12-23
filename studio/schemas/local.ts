import { defineArrayMember, defineField, defineType } from 'sanity'
import { REDES, leerUsuario } from '../../src/lib/redes.js'
import { HORAS, validarHora } from './horas'

const DIAS = [
  ['lunes', 'Lunes'],
  ['martes', 'Martes'],
  ['miercoles', 'Miércoles'],
  ['jueves', 'Jueves'],
  ['viernes', 'Viernes'],
  ['sabado', 'Sábado'],
  ['domingo', 'Domingo'],
] as const

const fecha = (ymd?: string) => (ymd ? ymd.split('-').reverse().join('/') : '¿qué día?')

/** Un día de la semana: cerrado, o de tal hora a tal hora. */
export const diaHorario = defineType({
  name: 'diaHorario',
  title: 'Día',
  type: 'object',
  options: { columns: 3 },
  fields: [
    defineField({ name: 'cerrado', title: 'Cerrado', type: 'boolean', initialValue: false }),
    defineField({
      name: 'abre',
      title: 'Abre',
      type: 'string',
      options: { list: HORAS },
      hidden: ({ parent }) => Boolean(parent?.cerrado),
      validation: (regla) => regla.custom(validarHora('abre')),
    }),
    defineField({
      name: 'cierra',
      title: 'Cierra',
      type: 'string',
      options: { list: HORAS },
      hidden: ({ parent }) => Boolean(parent?.cerrado),
      validation: (regla) => regla.custom(validarHora('cierra')),
    }),
  ],
})

/** Festivo, vacaciones o día con otro horario. */
export const diaEspecial = defineType({
  name: 'diaEspecial',
  title: 'Día especial',
  type: 'object',
  fieldsets: [
    {
      name: 'traducciones',
      title: 'Motivo en catalán y árabe (opcional)',
      description: 'Si los dejas vacíos, en esas páginas sale el motivo en castellano.',
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: 'desde',
      title: 'Día',
      type: 'date',
      options: { dateFormat: 'DD/MM/YYYY' },
      validation: (regla) => regla.required().error('Pon el día'),
    }),
    defineField({
      name: 'hasta',
      title: 'Hasta (incluido)',
      type: 'date',
      options: { dateFormat: 'DD/MM/YYYY' },
      description: 'Solo si son varios días seguidos, como unas vacaciones.',
      validation: (regla) =>
        regla.custom((hasta, { parent }) => {
          const desde = (parent as { desde?: string } | undefined)?.desde
          return !hasta || !desde || hasta >= desde ? true : 'Tiene que ser el mismo día o uno después'
        }),
    }),
    defineField({ name: 'cerrado', title: 'Cerrado todo el día', type: 'boolean', initialValue: true }),
    defineField({
      name: 'abre',
      title: 'Abre',
      type: 'string',
      options: { list: HORAS },
      hidden: ({ parent }) => parent?.cerrado !== false,
      validation: (regla) => regla.custom(validarHora('abre', true)),
    }),
    defineField({
      name: 'cierra',
      title: 'Cierra',
      type: 'string',
      options: { list: HORAS },
      hidden: ({ parent }) => parent?.cerrado !== false,
      validation: (regla) => regla.custom(validarHora('cierra', true)),
    }),
    defineField({
      name: 'motivo',
      title: 'Motivo',
      type: 'string',
      description: 'Sale en la web, por ejemplo: «Cerrado hoy (Navidad)».',
      placeholder: 'Navidad, vacaciones…',
    }),
    defineField({ name: 'motivoCa', title: 'Motivo en catalán', type: 'string', fieldset: 'traducciones' }),
    defineField({ name: 'motivoAr', title: 'Motivo en árabe', type: 'string', fieldset: 'traducciones' }),
  ],
  preview: {
    select: { desde: 'desde', hasta: 'hasta', cerrado: 'cerrado', abre: 'abre', cierra: 'cierra', motivo: 'motivo' },
    prepare: ({ desde, hasta, cerrado, abre, cierra, motivo }) => ({
      title: `${hasta && hasta !== desde ? `${fecha(desde)} – ${fecha(hasta)}` : fecha(desde)} · ${
        cerrado !== false ? 'Cerrado' : `de ${abre ?? '?'} a ${cierra ?? '?'}`
      }`,
      subtitle: motivo,
    }),
  },
})

/** El local: uno solo (se abre directamente desde el menú del panel). */
export const local = defineType({
  name: 'local',
  title: 'El local',
  type: 'document',
  icon: () => '🕒',
  fields: [
    defineField({
      name: 'horario',
      title: 'Horario de cada semana',
      type: 'object',
      description: 'El horario de siempre. Para festivos o vacaciones, usa «Días especiales».',
      fields: DIAS.map(([name, title]) => defineField({ name, title, type: 'diaHorario' })),
    }),
    defineField({
      name: 'diasEspeciales',
      title: 'Días especiales',
      type: 'array',
      description:
        'Festivos, vacaciones o días con otro horario. Mandan sobre el horario de la semana y la web los avisa con un mes de antelación.',
      of: [defineArrayMember({ type: 'diaEspecial' })],
    }),
    defineField({
      name: 'redes',
      title: 'Redes sociales',
      type: 'object',
      description: 'El usuario de cada una, sin @. La que dejes vacía no sale en la web.',
      fields: REDES.map(({ id, nombre }) =>
        defineField({
          name: id,
          title: nombre,
          type: 'string',
          validation: (regla) => regla.custom((valor) => leerUsuario(id, valor).error ?? true),
        }),
      ),
    }),
  ],
  preview: { prepare: () => ({ title: 'El local: horario, festivos y redes' }) },
})
