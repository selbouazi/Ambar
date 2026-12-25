/** Los textos de la web en catalán. */
import { site, notaGoogle } from './site'
import { resumenHorario } from '../lib/resumen-horario'
import { preciosCuscus } from './menu'
import { menuCa } from './menu.ca'
import type { copy as CopyEs } from './copy'

const horario = resumenHorario(site.hours, 'ca')

const cuscus = preciosCuscus(menuCa)

export const copyCa: typeof CopyEs = {
  nav: {
    subtitle: 'Restaurant halal al Vendrell',
  },

  hero: {
    lead: 'Restaurant halal al Vendrell: tagine, brasa, peix i cuscús els divendres.',
  },

  historia: {
    title: 'Un racó marroquí, obert a tota la família',
    body: 'A Ambar es cuina com al Marroc: el tagine sense presses, el cuscús només els divendres i el peix fet al moment. Qui ve amb nens destaca l’ambient tranquil; qui ve amb amics, la música suau i les taules còmodes. I gairebé tothom hi torna.',
  },

  cartaDestacada: {
    title: 'El que no pots deixar de tastar',
    description: 'Tres maneres de començar, amb els preus de la carta. La carta completa en té molts més.',
  },

  resenas: {
    title: 'Qui hi ve, hi torna',
    description: (nota: string = notaGoogle(), total: number = site.rating.count) =>
      `Opinions reals de la fitxa de Google. ${nota} sobre 5 amb ${total} ressenyes.`,
  },

  cierre: {
    titleA: 'Et guardem',
    titleB: 'una taula?',
    body: 'Escriu-nos per WhatsApp o truca’ns per reservar, sobretot si veniu en grup. També pots demanar per emportar o a domicili.',
  },

  gallery: {
    title: 'El local, per dins',
  },

  footer: {
    description: 'Cuina marroquina halal al Vendrell. Tagine, cuscús dels divendres, brasa, peix i marisc.',
  },

  carta: {
    headerLead:
      'Cuina marroquina, brasa, peix i plats combinats. El cuscús només se serveix els divendres. Preus en euros, IVA inclòs llevat d’error.',
    searchPlaceholder: 'Cerca a la carta: tagine, tacos, pizza…',
    empty: 'No trobem aquest plat. Truca’ns i et diem si el tenim avui.',
    footnotePrefix: 'Per als al·lèrgens, pregunta al personal. Comandes i reserves: ',
    hoursNote: horario,
    closingTitle: 'T’ho emportes o seus a menjar?',
    closingText: 'Hi ha servei al local, per emportar i a domicili.',
  },

  info: {
    lead: 'Tot el que és pràctic per a la teva visita: horari, com arribar-hi, on aparcar i què pots demanar. Si tens cap dubte, truca’ns.',
    horarioDesc: horario,
    horarioNote: 'L’horari pot canviar els festius. Truca’ns si vens de lluny.',
    couscousTitle: 'Cuscús, només els divendres',
    couscousText: 'Es prepara aquell dia i se serveix mentre en quedi.',
    llegarDesc: 'A la carretera de Valls, 70, amb places gratuïtes al carrer. A l’hora punta costa trobar lloc.',
    parkingNote: 'Aparcament gratuït al carrer. A l’hora punta pot costar trobar plaça.',
    serviciosTitle: 'Què hi trobaràs',
    serviciosDesc: 'Serveis confirmats a la fitxa de Google del restaurant.',
    servicios: [
      {
        icon: 'moon',
        title: 'Menjar-hi i terrassa',
        detail: 'Servei a taula i a la barra, també a la terrassa.',
      },
      {
        icon: 'delivery',
        title: 'Per emportar i a domicili',
        detail: 'Recollida al local, lliurament a domicili i lliurament sense contacte.',
      },
      {
        icon: 'coffee',
        title: 'Ambient tranquil',
        detail: 'Local climatitzat, informal i tranquil, amb música suau.',
      },
      {
        icon: 'family',
        title: 'Ideal per a famílies',
        detail: 'Apte per a nens i amb menú infantil. També per a grups.',
      },
      {
        icon: 'wheelchair',
        title: 'Accessible',
        detail: 'Accés, lavabo i aparcament adaptats per a cadires de rodes.',
      },
      {
        icon: 'check',
        title: 'Wi-Fi i pagament amb targeta',
        detail: 'Wi-Fi gratuït i pagament amb targeta de crèdit, dèbit o mòbil (NFC).',
      },
    ],
    reservaNote: 'Veniu en grup? Truqueu abans al 666 05 55 26 i us guardem la taula.',
    faqTitle: 'Preguntes freqüents',
    faqDesc: 'Els dubtes que més ens arriben per telèfon.',
    faqHelp: 'No trobes la teva pregunta?',
    faq: [
      {
        question: 'Tota la cuina és halal?',
        answer:
          'Som un restaurant halal. Si vols saber d’on ve la carn o com està certificada, truca’ns al 666 05 55 26.',
      },
      {
        question: 'I si tinc al·lèrgies o intoleràncies?',
        answer:
          'Digues-ho al personal abans de demanar, o truca al 666 05 55 26, i t’indicaran quins plats pots prendre.',
      },
      {
        question: 'Cal reservar?',
        answer: 'Pots trucar al 666 05 55 26 per reservar, sobretot si sou un grup.',
      },
      {
        question: 'Es pot venir amb nens?',
        answer: 'Sí, és un local familiar i hi ha menú infantil.',
      },
      {
        question: 'Hi podem anar en grup?',
        answer: 'Sí. Truca abans al 666 05 55 26 i digues-nos quants sou, per guardar-vos la taula.',
      },
      {
        question: 'Es pot demanar per emportar?',
        answer: 'Sí: per emportar, a domicili i lliurament sense contacte.',
      },
      {
        question: 'Quin dia hi ha cuscús?',
        answer: cuscus ? `Els divendres: ${cuscus}.` : 'Els divendres.',
      },
      {
        question: 'On es pot aparcar?',
        answer: 'Al carrer, gratis; a l’hora punta pot costar trobar plaça.',
      },
      {
        question: 'Es pot pagar amb targeta?',
        answer: 'Sí, amb targeta de crèdit, de dèbit o amb el mòbil (NFC).',
      },
      {
        question: 'És accessible amb cadira de rodes?',
        answer: 'Sí: l’accés, el lavabo i l’aparcament estan adaptats.',
      },
      {
        question: 'Quin és l’horari?',
        answer: `${horario} Els festius pot canviar; truca’ns al 666 05 55 26.`,
      },
    ],
  },

  resenasPage: {
    lead: 'Ressenyes publicades a la fitxa de Google del restaurant. Les mostrem tal com són, en castellà, amb fragments quan el text és llarg.',
    footnote:
      'Ressenyes de Google, fragments. La web no verifica les ressenyes. Les pots llegir totes a la fitxa del restaurant.',
    footnoteLive:
      'Ressenyes de Google Maps, tal com les van escriure. La web no verifica les ressenyes. Les pots llegir totes a la fitxa del restaurant.',
    highlightsTitle: 'El que més es repeteix',
    closingTitle: 'Vine a comprovar-ho',
    closingText: 'Truca per reservar o demana per emportar.',
  },

  noMatch: {
    lead: `Potser l’enllaç ha canviat. Torna a l’inici, mira la carta o truca’ns: continuem a la carretera de Valls, 70, ${site.address.city}.`,
  },

  seo: {
    home: {
      title: 'Restaurant Halal Ambar · Cuina marroquina halal al Vendrell',
      description: `Restaurant halal al Vendrell: tagine, brasa, peix, cuscús els divendres i plats combinats. ${notaGoogle()} sobre 5 amb ${site.rating.count} ressenyes a Google.`,
    },
    carta: {
      title: 'La carta · Restaurant Halal Ambar, el Vendrell',
      description:
        'Carta completa d’Ambar: tagine, cuscús dels divendres, tacos, pizzes, peix fresc, marisc i plats combinats. Preus en euros.',
    },
    info: {
      title: 'El local i com arribar-hi · Restaurant Halal Ambar, el Vendrell',
      description:
        'Horari, adreça, aparcament i serveis del Restaurant Halal Ambar al Vendrell: terrassa, per emportar, a domicili i local accessible.',
    },
    resenas: {
      title: 'Ressenyes · Restaurant Halal Ambar, el Vendrell',
      description: `Opinions de clients d’Ambar al Vendrell: ${notaGoogle()} sobre 5 amb ${site.rating.count} ressenyes a Google. Cuina marroquina halal, tagine i cuscús dels divendres.`,
    },
    notFound: {
      title: 'Pàgina no trobada · Restaurant Halal Ambar',
      description:
        'La pàgina que busques no existeix. Torna a l’inici o consulta la carta del Restaurant Halal Ambar al Vendrell.',
    },
  },
}
