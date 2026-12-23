import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { esESLocale } from '@sanity/locale-es-es'
import proyecto from './proyecto.json'
import { estructura } from './estructura'
import { schemaTypes } from './schemas'

/** El local es uno solo: ni se crea otro, ni se borra, ni se duplica. */
const UNICOS = new Set(['local'])
const ACCIONES_UNICOS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'ambar',
  title: 'Ambar · Panel',
  projectId: proyecto.projectId || 'falta-id',
  dataset: proyecto.dataset,
  plugins: [structureTool({ structure: estructura }), esESLocale()],
  schema: {
    types: schemaTypes,
    templates: (plantillas) => plantillas.filter(({ schemaType }) => !UNICOS.has(schemaType)),
  },
  document: {
    actions: (acciones, { schemaType }) =>
      UNICOS.has(schemaType) ? acciones.filter(({ action }) => action && ACCIONES_UNICOS.has(action)) : acciones,
    newDocumentOptions: (opciones, { creationContext }) =>
      creationContext.type === 'global' ? opciones.filter(({ templateId }) => !UNICOS.has(templateId)) : opciones,
  },
})
