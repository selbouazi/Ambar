import type { StructureResolver } from 'sanity/structure'

/** El menú del modo avanzado: primero el local (horario, festivos y redes) y luego la carta, por orden. */
export const estructura: StructureResolver = (S) =>
  S.list()
    .title('Ambar')
    .items([
      S.listItem()
        .title('Horario, festivos y redes')
        .id('local')
        .icon(() => '🕒')
        .child(S.document().schemaType('local').documentId('local').title('Horario, festivos y redes')),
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
