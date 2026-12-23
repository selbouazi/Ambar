import type { StructureResolver } from 'sanity/structure'

/** El menú del panel: primero el local (horario y festivos) y luego la carta, por orden. */
export const estructura: StructureResolver = (S) =>
  S.list()
    .title('Ambar')
    .items([
      S.listItem()
        .title('Horario y festivos')
        .id('local')
        .icon(() => '🕒')
        .child(S.document().schemaType('local').documentId('local').title('Horario y festivos')),
      S.divider(),
      S.listItem()
        .title('Carta')
        .id('carta')
        .icon(() => '📋')
        .child(
          S.documentTypeList('categoria')
            .title('Carta')
            .defaultOrdering([{ field: 'orden', direction: 'asc' }]),
        ),
    ])
