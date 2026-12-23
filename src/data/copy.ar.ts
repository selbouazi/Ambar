/**
 * Textos de la web en árabe estándar. Misma forma que `copy.ts`.
 *
 * PENDIENTE: traducción hecha para la web; el titular debe revisarla antes de
 * darla por buena. No añade datos: dice lo mismo que la versión en castellano.
 *
 * El nombre «Ambar» y la dirección se dejan en letra latina: es como están en
 * el rótulo y en Google Maps.
 */
import { site, notaGoogle } from './site'
import { resumenHorario } from '../lib/resumen-horario'
import { menuItemCount } from './menu'
import type { copy as CopyEs } from './copy'

const TEL = site.phone.display

export const hoursSummaryAr = resumenHorario(site.hours, 'ar')

export const copyAr: typeof CopyEs = {
  nav: {
    subtitle: 'مطعم حلال في El Vendrell',
  },

  hero: {
    kicker: 'مطبخ مغربي حلال',
    lead: 'مطعم حلال في El Vendrell: طاجين ومشاوي وأسماك، والكسكس كل يوم جمعة.',
    panelTitle: 'حلال، من المطبخ إلى المائدة',
    panelText: 'طاجين على نار هادئة، وكسكس يوم الجمعة، ومأكولات بحرية طازجة ومشاوي.',
  },

  historia: {
    title: 'ركن مغربي مفتوح لكل العائلة',
    description: 'طبخ بيتي وحصص وافرة وقاعة هادئة ومكيّفة في Ctra. de Valls.',
    body: 'في Ambar نطبخ كما في المغرب: الطاجين على مهل، والكسكس يوم الجمعة فقط، والسمك يُحضَّر عند الطلب. من يأتي مع أطفاله يعجبه الجو الهادئ، ومن يأتي مع أصدقائه تعجبه الموسيقى الخافتة والطاولات المريحة. والجميع تقريبًا يعودون.',
    reserveNote: 'إذا كنتم مجموعة، اتصلوا مسبقًا ونحجز لكم الطاولة.',
  },

  cartaDestacada: {
    title: 'أطباق لا تفوّت تذوّقها',
    description: 'ثلاث طرق للبداية، بأسعار قائمة الطعام. وفي القائمة الكاملة المزيد.',
  },

  couscous: {
    title: 'الكسكس، يوم الجمعة',
  },

  resenas: {
    title: 'من يزورنا يعود',
    description: (nota: string = notaGoogle(), total: number = site.rating.count) =>
      `آراء حقيقية من صفحتنا على Google. المعدل ${nota} من 5 بناءً على ${total} تقييمًا.`,
  },

  familias: {
    title: 'لزيارة عائلية على مهل',
    description:
      'مكان هادئ ومكيّف، مع تراس وقائمة للأطفال وحصص وافرة. هذا أكثر ما يذكره من يأتون مع أطفالهم.',
    services: [
      { icon: 'moon', label: 'مطبخ حلال' },
      { icon: 'family', label: 'قائمة للأطفال' },
      { icon: 'delivery', label: 'طلبات خارجية وتوصيل' },
      { icon: 'check', label: 'خدمة على الطاولة' },
      { icon: 'wheelchair', label: 'مدخل مهيّأ للكراسي المتحركة' },
      { icon: 'car', label: 'موقف سيارات في الشارع' },
    ],
  },

  llegar: {
    title: 'كيف تصل إلينا',
    description:
      'نحن في Ctra. de Valls, 70 في El Vendrell. توجد مواقف مجانية في الشارع، لكن يصعب إيجاد مكان في ساعات الذروة.',
  },

  cierre: {
    titleA: 'هل نحجز',
    titleB: 'لك طاولة؟',
    body: 'راسلنا عبر واتساب أو اتصل بنا للحجز، خصوصًا إذا كنتم مجموعة. ويمكنك أيضًا طلب الطعام لأخذه معك أو لتوصيله إلى المنزل.',
  },

  gallery: {
    title: 'المطعم من الداخل',
  },

  footer: {
    description: 'مطبخ مغربي حلال في El Vendrell. طاجين وكسكس يوم الجمعة ومشاوي وأسماك ومأكولات بحرية.',
  },

  carta: {
    headerLead:
      'مطبخ مغربي ومشاوي وأسماك وأطباق مشكّلة. يُقدَّم الكسكس يوم الجمعة فقط. الأسعار باليورو وتشمل ضريبة القيمة المضافة ما لم يقع خطأ.',
    searchPlaceholder: 'ابحث في القائمة: طاجين، تاكوس، بيتزا…',
    empty: 'لم نجد هذا الطبق. اتصل بنا لنخبرك إن كان متوفرًا اليوم.',
    footnotePrefix: 'لمعرفة مسببات الحساسية، اسأل العاملين. للطلبات والحجز: ',
    hoursNote: hoursSummaryAr,
    closingTitle: 'تأخذه معك أم تأكل عندنا؟',
    closingText: 'نقدّم الطعام في المطعم، وللطلبات الخارجية، ومع التوصيل إلى المنزل.',
  },

  info: {
    lead: 'كل ما تحتاجه لزيارتك: أوقات العمل، وكيف تصل، وأين توقف سيارتك، وما يمكنك طلبه. وإن بقي لديك سؤال، اتصل بنا.',
    horarioDesc: hoursSummaryAr,
    horarioNote: 'قد تتغيّر الأوقات في أيام العطل. اتصل بنا إن كنت قادمًا من بعيد.',
    couscousTitle: 'الكسكس، يوم الجمعة فقط',
    couscousText: 'نحضّره في ذلك اليوم ونقدّمه حتى نفاد الكمية.',
    llegarDesc:
      'في Ctra. de Valls, 70، مع مواقف مجانية في الشارع. يصعب إيجاد مكان في ساعات الذروة.',
    serviciosTitle: 'ماذا ستجد عندنا',
    serviciosDesc: 'خدمات مؤكدة في صفحة المطعم على Google.',
    servicios: [
      {
        icon: 'moon',
        title: 'الأكل في المطعم والتراس',
        detail: 'خدمة على الطاولة وعند البار، وفي التراس أيضًا.',
      },
      {
        icon: 'delivery',
        title: 'طلبات خارجية وتوصيل',
        detail: 'استلام من المطعم، وتوصيل إلى المنزل، وتسليم دون تلامس.',
      },
      {
        icon: 'coffee',
        title: 'أجواء هادئة',
        detail: 'مكان مكيّف وبسيط وهادئ، مع موسيقى خافتة.',
      },
      {
        icon: 'family',
        title: 'مثالي للعائلات',
        detail: 'مناسب للأطفال وفيه قائمة خاصة بهم. ومناسب للمجموعات أيضًا.',
      },
      {
        icon: 'wheelchair',
        title: 'مهيّأ لذوي الاحتياجات الخاصة',
        detail: 'المدخل ودورة المياه وموقف السيارات مهيّأة للكراسي المتحركة.',
      },
      {
        icon: 'check',
        title: 'واي فاي والدفع بالبطاقة',
        detail: 'واي فاي مجاني، والدفع ببطاقة الائتمان أو الخصم أو بالهاتف (NFC).',
      },
    ],
    reservaNote: `هل أنتم مجموعة؟ اتصلوا مسبقًا على ${TEL} ونحجز لكم الطاولة.`,
    faqTitle: 'أسئلة شائعة',
    faqDesc: 'أكثر ما يسألنا عنه الناس عبر الهاتف.',
    faqHelp: 'لم تجد سؤالك؟',
    faq: [
      {
        question: 'هل كل الطعام حلال؟',
        answer: `نحن مطعم حلال. إذا أردت معرفة مصدر اللحم أو شهادته، اتصل بنا على ${TEL}.`,
      },
      {
        question: 'ماذا لو كانت لدي حساسية من بعض الأطعمة؟',
        answer: `أخبر العاملين قبل الطلب، أو اتصل على ${TEL}، ليخبروك بالأطباق المناسبة لك.`,
      },
      {
        question: 'هل يجب الحجز؟',
        answer: `يمكنك الاتصال على ${TEL} للحجز، خصوصًا إذا كنتم مجموعة.`,
      },
      {
        question: 'هل يمكن المجيء مع الأطفال؟',
        answer: 'نعم، المكان عائلي ولدينا قائمة للأطفال.',
      },
      {
        question: 'هل يمكننا المجيء كمجموعة؟',
        answer: `نعم. اتصلوا مسبقًا على ${TEL} وأخبرونا بعددكم لنحجز لكم الطاولة.`,
      },
      {
        question: 'هل يمكن طلب الطعام لأخذه؟',
        answer: 'نعم: لأخذه معك، أو مع التوصيل إلى المنزل، أو التسليم دون تلامس.',
      },
      {
        question: 'في أي يوم يوجد الكسكس؟',
        answer: 'يوم الجمعة: بالدجاج 7 €، وبلحم العجل 8 €.',
      },
      {
        question: 'أين يمكن إيقاف السيارة؟',
        answer: 'في الشارع، مجانًا؛ وقد يصعب إيجاد مكان في ساعات الذروة.',
      },
      {
        question: 'هل يمكن الدفع بالبطاقة؟',
        answer: 'نعم، ببطاقة الائتمان أو الخصم أو بالهاتف (NFC).',
      },
      {
        question: 'هل المكان مهيّأ للكراسي المتحركة؟',
        answer: 'نعم: المدخل ودورة المياه وموقف السيارات مهيّأة.',
      },
      {
        question: 'ما هي أوقات العمل؟',
        answer: `${hoursSummaryAr} قد تتغيّر الأوقات في أيام العطل؛ اتصل بنا على ${TEL}.`,
      },
    ],
  },

  resenasPage: {
    lead: 'تقييمات منشورة في صفحة المطعم على Google. نعرضها كما هي، بالإسبانية، مع مقتطفات عندما يكون النص طويلًا.',
    footnote:
      'مقتطفات من تقييمات Google. لا يتحقق هذا الموقع من التقييمات. يمكنك قراءتها كلها في صفحة المطعم.',
    footnoteLive:
      'تقييمات من Google Maps كما كتبها أصحابها. لا يتحقق هذا الموقع من التقييمات. يمكنك قراءتها كلها في صفحة المطعم.',
    highlightsTitle: 'أكثر ما يتكرر',
    closingTitle: 'تعال وجرّب بنفسك',
    closingText: 'اتصل للحجز أو اطلب طعامك لتأخذه معك.',
  },

  // Las páginas legales solo están en castellano: estos textos no se usan en árabe.
  legal: {
    prices:
      'أسعار القائمة باليورو وتشمل ضريبة القيمة المضافة. قد تتغيّر حسب الموسم أو توفّر المنتجات الطازجة؛ لمعرفة مسببات الحساسية، اسأل العاملين.',
    jurisdictionCity: site.address.city,
    cookiesDescription:
      'لا يستخدم هذا الموقع ملفات تعريف ارتباط للإعلانات أو التحليلات. قد تستخدمها Google فقط إذا قررت تحميل الخريطة.',
    cookiesMap:
      'لا تُحمَّل الخريطة عند فتح الصفحة، بل فقط إذا ضغطت «تحميل الخريطة». عندها قد تثبّت Google ملفاتها. إن لم ترغب في ذلك، استخدم زر «افتح في Google Maps» الذي يفتح صفحة جديدة.',
  },

  noMatch: {
    lead: `ربما تغيّر الرابط. عد إلى الصفحة الرئيسية أو اطّلع على القائمة أو اتصل بنا: ما زلنا في Ctra. de Valls, 70, ${site.address.city}.`,
  },

  seo: {
    home: {
      title: 'مطعم Ambar الحلال · مطبخ مغربي في El Vendrell',
      description:
        `مطعم حلال في El Vendrell: طاجين ومشاوي وأسماك وكسكس يوم الجمعة وأطباق مشكّلة. ${notaGoogle()} من 5 بناءً على ${site.rating.count} تقييمًا على Google.`,
    },
    carta: {
      title: 'قائمة الطعام · مطعم Ambar الحلال، El Vendrell',
      description:
        'قائمة Ambar الكاملة: طاجين وكسكس يوم الجمعة وتاكوس وبيتزا وأسماك طازجة ومأكولات بحرية وأطباق مشكّلة. الأسعار باليورو.',
    },
    info: {
      title: 'المطعم وكيف تصل إليه · مطعم Ambar الحلال، El Vendrell',
      description:
        'أوقات العمل والعنوان ومواقف السيارات وخدمات مطعم Ambar الحلال في El Vendrell: تراس وطلبات خارجية وتوصيل ومكان مهيّأ للكراسي المتحركة.',
    },
    resenas: {
      title: 'التقييمات · مطعم Ambar الحلال، El Vendrell',
      description:
        `آراء زبائن Ambar في El Vendrell: ${notaGoogle()} من 5 بناءً على ${site.rating.count} تقييمًا على Google. مطبخ مغربي حلال وطاجين وكسكس يوم الجمعة.`,
    },
    notFound: {
      title: 'الصفحة غير موجودة · مطعم Ambar الحلال',
      description:
        'الصفحة التي تبحث عنها غير موجودة. عد إلى الصفحة الرئيسية أو اطّلع على قائمة مطعم Ambar الحلال في El Vendrell.',
    },
  },

  menuCount: menuItemCount,
}
