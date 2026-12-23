/** Todos los textos de la web en un único lugar. */
import { site, hoursSummary, notaGoogle } from './site'
import { menuItemCount } from './menu'

export const copy = {
  nav: {
    subtitle: 'Restaurante halal en El Vendrell',
  },

  hero: {
    kicker: 'Cocina marroquí halal',
    lead: 'Restaurante halal en El Vendrell: tajín, parrilla, pescado y cuscús los viernes.',
    panelTitle: 'Halal, de la cocina a la mesa',
    panelText:
      'Tajín a fuego lento, cuscús los viernes, marisco fresco y parrilla.',
  },

  historia: {
    title: 'Un rincón marroquí, abierto a toda la familia',
    description:
      'Cocina de casa, raciones generosas y un comedor tranquilo y climatizado en la Ctra. de Valls.',
    body: 'En Ambar se cocina como en Marruecos: el tajín sin prisa, el cuscús solo los viernes y el pescado hecho al momento. Quien viene con niños destaca el ambiente tranquilo; quien viene con amigos, la música suave y las mesas cómodas. Y casi todos repiten.',
    reserveNote: 'Si venís en grupo, llamad antes y os guardamos la mesa.',
  },

  cartaDestacada: {
    title: 'Lo que no puedes irte sin probar',
    description: 'Tres maneras de empezar, con los precios de la carta. La carta completa tiene mucho más.',
  },

  couscous: {
    title: 'Cuscús, los viernes',
  },

  resenas: {
    title: 'Quien viene, repite',
    /** Con la nota y el número de reseñas de Google, en directo si los hay. */
    description: (nota: string = notaGoogle(), total: number = site.rating.count) =>
      `Opiniones reales de la ficha de Google. ${nota} sobre 5 con ${total} reseñas.`,
  },

  familias: {
    title: 'Para venir en familia, sin prisa',
    description:
      'Un local tranquilo y climatizado, con terraza, menú infantil y raciones abundantes. Lo que más repiten quienes vienen con niños.',
    services: [
      { icon: 'moon', label: 'Cocina halal' },
      { icon: 'family', label: 'Menú infantil' },
      { icon: 'delivery', label: 'Para llevar y a domicilio' },
      { icon: 'check', label: 'Servicio en mesa' },
      { icon: 'wheelchair', label: 'Acceso adaptado' },
      { icon: 'car', label: 'Aparcamiento en la calle' },
    ],
  },

  llegar: {
    title: 'Cómo llegar',
    description:
      'Estamos en la Ctra. de Valls, 70, en El Vendrell. Hay plazas gratuitas en la calle, aunque en hora punta cuesta encontrar sitio.',
  },

  cierre: {
    titleA: '¿Te guardamos',
    titleB: 'una mesa?',
    body: 'Escríbenos por WhatsApp o llámanos para reservar, sobre todo si venís en grupo. También puedes pedir para llevar o a domicilio.',
  },

  gallery: {
    title: 'El local, por dentro',
  },

  footer: {
    description:
      'Cocina marroquí halal en El Vendrell. Tajín, cuscús de los viernes, parrilla, pescado y marisco.',
  },

  carta: {
    headerLead:
      'Cocina marroquí, parrilla, pescado y platos combinados. El cuscús solo se sirve los viernes. Precios en euros, IVA incluido salvo error.',
    searchPlaceholder: 'Buscar en la carta: tajín, tacos, pizza…',
    empty: 'No encontramos ese plato. Llámanos y te decimos si lo tenemos hoy.',
    footnotePrefix: 'Para alérgenos, consulta al personal. Pedidos y reservas: ',
    hoursNote: hoursSummary,
    closingTitle: '¿Lo pides para llevar o te sientas a comer?',
    closingText: 'Hay servicio en el local, para llevar y entrega a domicilio.',
  },

  info: {
    lead: 'Todo lo práctico para tu visita: horario, cómo llegar, dónde aparcar y qué puedes pedir. Si te queda alguna duda, llámanos.',
    horarioDesc: hoursSummary,
    horarioNote: 'El horario puede variar en festivos. Llámanos si vienes desde lejos.',
    couscousTitle: 'Cuscús, solo los viernes',
    couscousText: 'Se prepara ese día y se sirve mientras dure la olla.',
    llegarDesc:
      'En la Ctra. de Valls, 70, con plazas gratuitas en la calle. En hora punta cuesta encontrar sitio.',
    serviciosTitle: 'Lo que encontrarás',
    serviciosDesc: 'Servicios confirmados en la ficha de Google del restaurante.',
    servicios: [
      {
        icon: 'moon',
        title: 'Comer allí y terraza',
        detail: 'Servicio en mesa y en barra, también en la terraza.',
      },
      {
        icon: 'delivery',
        title: 'Para llevar y a domicilio',
        detail: 'Recogida en el local, entrega a domicilio y entrega sin contacto.',
      },
      {
        icon: 'coffee',
        title: 'Ambiente tranquilo',
        detail: 'Local climatizado, informal y tranquilo, con música suave.',
      },
      {
        icon: 'family',
        title: 'Ideal para familias',
        detail: 'Apto para niños y con menú infantil. También para grupos.',
      },
      {
        icon: 'wheelchair',
        title: 'Accesible',
        detail: 'Acceso, aseo y aparcamiento adaptados para sillas de ruedas.',
      },
      {
        icon: 'check',
        title: 'Wi-Fi y pago con tarjeta',
        detail: 'Wi-Fi gratis y pago con tarjeta de crédito, débito o móvil (NFC).',
      },
    ],
    reservaNote: '¿Venís en grupo? Llama antes al 666 05 55 26 y os guardamos la mesa.',
    faqTitle: 'Preguntas frecuentes',
    faqDesc: 'Las dudas que más nos llegan por teléfono.',
    faqHelp: '¿No encuentras tu pregunta?',
    faq: [
      {
        question: '¿Es toda la cocina halal?',
        answer:
          'Somos un restaurante halal. Si quieres saber de dónde viene la carne o cómo está certificada, llámanos al 666 05 55 26.',
      },
      {
        question: '¿Y si tengo alergias o intolerancias?',
        answer: 'Díselo al personal antes de pedir, o llama al 666 05 55 26, y te indican qué platos puedes tomar.',
      },
      {
        question: '¿Hace falta reservar?',
        answer: 'Puedes llamar al 666 05 55 26 para reservar, sobre todo si sois grupo.',
      },
      {
        question: '¿Se puede ir con niños?',
        answer: 'Sí, es un local familiar y hay menú infantil.',
      },
      {
        question: '¿Podemos ir en grupo?',
        answer: 'Sí. Llama antes al 666 05 55 26 y dinos cuántos sois, para guardaros la mesa.',
      },
      {
        question: '¿Hay opción para llevar?',
        answer: 'Sí: para llevar, a domicilio y entrega sin contacto.',
      },
      {
        question: '¿Qué día hay cuscús?',
        answer: 'Los viernes: de pollo, 7 €; de ternera, 8 €.',
      },
      {
        question: '¿Dónde se puede aparcar?',
        answer: 'En la calle, gratis; en horas punta puede costar encontrar plaza.',
      },
      {
        question: '¿Se puede pagar con tarjeta?',
        answer: 'Sí, con tarjeta de crédito, de débito o con el móvil (NFC).',
      },
      {
        question: '¿Es accesible en silla de ruedas?',
        answer: 'Sí: el acceso, el aseo y el aparcamiento están adaptados.',
      },
      {
        question: '¿Cuál es el horario?',
        answer: `${hoursSummary} En festivos puede cambiar; llámanos al 666 05 55 26.`,
      },
    ],
  },

  resenasPage: {
    lead: 'Reseñas publicadas en la ficha de Google del restaurante. Las mostramos tal cual, con extractos cuando el texto es largo.',
    footnote:
      'Reseñas de Google, extractos. Las reseñas no están verificadas por la web. Puedes leerlas todas en la ficha del restaurante.',
    /** Con las reseñas en directo de Google: van enteras, sin extractos. */
    footnoteLive:
      'Reseñas de Google Maps, tal cual las escribieron. Las reseñas no están verificadas por la web. Puedes leerlas todas en la ficha del restaurante.',
    highlightsTitle: 'Lo que más se repite',
    closingTitle: 'Ven a comprobarlo tú mismo',
    closingText: 'Llama para reservar o pide para llevar.',
  },

  legal: {
    prices:
      'Los precios de la carta están expresados en euros e incluyen el IVA. Pueden variar por temporada o disponibilidad de producto fresco; para alérgenos, consulta al personal.',
    jurisdictionCity: site.address.city,
    cookiesDescription:
      'Este sitio no usa cookies publicitarias ni de analítica. Solo Google puede usar cookies si decides cargar el mapa.',
    cookiesMap:
      'el mapa no se carga al abrir la página. Solo se incrusta si pulsas «Cargar mapa». En ese momento Google puede instalar sus propias cookies. Si no quieres, usa el botón «Abrir en Google Maps», que abre una pestaña nueva.',
  },

  noMatch: {
    lead: `Puede que el enlace haya cambiado. Vuelve al inicio, mira la carta o llámanos: seguimos en la Ctra. de Valls, 70, ${site.address.city}.`,
  },

  seo: {
    home: {
      title: 'Restaurante Halal Ambar · Cocina marroquí halal en El Vendrell',
      description:
        `Restaurante halal en El Vendrell: tajín, parrilla, pescado, cuscús los viernes y platos combinados. ${notaGoogle()} sobre 5 con ${site.rating.count} reseñas en Google.`,
    },
    carta: {
      title: 'La carta · Restaurante Halal Ambar, El Vendrell',
      description:
        'Carta completa de Ambar: tajín, cuscús de los viernes, tacos, pizzas, pescado fresco, marisco y platos combinados. Precios en euros.',
    },
    info: {
      title: 'El local y cómo llegar · Restaurante Halal Ambar, El Vendrell',
      description:
        'Horario, dirección, aparcamiento y servicios del Restaurante Halal Ambar en El Vendrell: terraza, para llevar, a domicilio y local accesible.',
    },
    resenas: {
      title: 'Reseñas · Restaurante Halal Ambar, El Vendrell',
      description:
        `Opiniones de clientes de Ambar en El Vendrell: ${notaGoogle()} sobre 5 con ${site.rating.count} reseñas en Google. Cocina marroquí halal, tajín y cuscús de los viernes.`,
    },
    notFound: {
      title: 'Página no encontrada · Restaurante Halal Ambar',
      description:
        'La página que buscas no existe. Vuelve al inicio o consulta la carta del Restaurante Halal Ambar en El Vendrell.',
    },
  },

  menuCount: menuItemCount,
}
