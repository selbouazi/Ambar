/**
 * El panel en árabe marroquí, con el tono de una aplicación seria: palabras
 * que entiende cualquiera (نشر, تعديل, إغلاق), ni de la calle ni de libro. A la
 * izquierda va el texto en castellano que se usa en el panel; si falta uno
 * aquí, no compila. {0} y {1} son huecos (un plato, un precio…).
 *
 * Los nombres de los platos y de las secciones se quedan en castellano.
 */
export const AR = {
  // Partes del panel
  Carta: 'المنيو',
  Horario: 'أوقات العمل',
  'Días cerrados': 'أيام الإغلاق',
  Redes: 'شبكات التواصل',
  'Partes del panel': 'أقسام لوحة التحكم',
  'Ver la web': 'زيارة الموقع',
  Web: 'الموقع',
  'Modo avanzado': 'الوضع المتقدم',
  'Cerrar sesión': 'تسجيل الخروج',
  'Volver al panel': 'الرجوع للوحة التحكم',
  'Abriendo tu carta…': 'جاري فتح المنيو…',
  'No se ha podido abrir tu carta. Mira si tienes internet.': 'لم يتم فتح المنيو. تأكد من الاتصال بالأنترنت.',
  'Probar otra vez': 'إعادة المحاولة',

  // Publicar
  Publicar: 'نشر',
  'Publicar todo': 'نشر الكل',
  'Publicando…': 'جاري النشر…',
  'Seguir cambiando': 'متابعة التعديل',
  Volver: 'رجوع',
  'Sin publicar': 'لم يُنشر بعد',
  'Cambios sin publicar': 'تغييرات لم تُنشر بعد',
  'No queda nada por publicar.': 'لا توجد تغييرات للنشر.',
  Publicado: 'تم النشر',
  'Publicado.': 'تم النشر.',
  'Deshecho.': 'تم التراجع.',
  'La web se está actualizando, tarda un minuto más o menos.': 'جاري تحديث الموقع، حوالي دقيقة.',
  'La web está como antes.': 'الموقع رجع كما كان.',
  'Ya está en la web.': 'تم نشر التغييرات فالموقع.',
  ', pero la web tarda más de lo normal. Mírala dentro de un rato.': '، ولكن الموقع تأخر فالتحديث. راجعه بعد قليل.',
  'Cerrar el aviso': 'إغلاق الإشعار',
  Deshacer: 'تراجع',
  'Deshacer todo': 'التراجع عن الكل',
  'Antes:': 'سابقًا:',
  'Ahora:': 'حاليًا:',

  // Si algo falla
  'Se ha cerrado la sesión. Tus cambios siguen guardados.': 'تم تسجيل الخروج من الحساب. التغييرات ديالك محفوظة.',
  'Volver a entrar': 'تسجيل الدخول',
  'Esta cuenta no puede publicar. Entra con el correo del restaurante.':
    'هاد الحساب ما عندوش صلاحية النشر. المرجو الدخول بالبريد الإلكتروني ديال المطعم.',
  'No hay internet. Tus cambios siguen aquí: dale a Publicar cuando vuelva.':
    'لا يوجد اتصال بالأنترنت. التغييرات ديالك محفوظة: عند عودة الاتصال، اضغط على «نشر».',
  'No se ha podido publicar. Tus cambios siguen aquí: prueba otra vez.':
    'لم يتم النشر. التغييرات ديالك محفوظة: حاول مرة أخرى.',
  'Falta el nombre del plato.': 'المرجو كتابة اسم الطبق.',
  'Falta el precio de «{0}».': 'المرجو كتابة ثمن «{0}».',
  Arreglarlo: 'تصحيح',

  // Carta
  'Secciones de la carta': 'أقسام المنيو',
  'Toca un plato para cambiarle el precio o la foto, o para esconderlo.':
    'اضغط على أي طبق باش تغيّر الثمن أو الصورة، أو باش تخفيه.',
  'La carta está vacía.': 'المنيو فارغ.',
  'Añadir un plato': 'إضافة طبق',
  Siguiente: 'القسم التالي',
  Consultar: 'اسأل عن الثمن',
  'Sin precio': 'بدون ثمن',
  'Sin foto': 'بدون صورة',
  'Sin nombre': 'بدون اسم',
  Escondido: 'مخفي',

  // Un plato
  'Plato nuevo': 'طبق جديد',
  Nombre: 'الاسم (بالإسبانية)',
  'Por ejemplo, Taco de cordero': 'مثلًا: Taco de cordero',
  Precio: 'الثمن',
  'Precio, {0}': 'الثمن، {0}',
  '{0}, en euros': '{0}، بالأورو',
  '{0}: 50 céntimos menos': '{0}: تنقيص 50 سنتيم',
  '{0}: 50 céntimos más': '{0}: زيادة 50 سنتيم',
  'Antes: {0}': 'الثمن السابق: {0}',
  'Toca el número para escribirlo': 'اضغط على الرقم لكتابة الثمن',
  'Ahora en la web pone «Consultar». En cuanto pongas un precio, saldrá el precio.':
    'حاليًا كيظهر فالموقع «Consultar». بمجرد ما تكتب الثمن، غادي يظهر فالموقع.',
  '¿Sale en la carta?': 'واش كيظهر فالمنيو؟',
  'Sí, sale': 'نعم، ظاهر',
  'Escóndelo si se ha acabado. No se borra: lo vuelves a sacar cuando quieras.':
    'إذا سالا الطبق، يمكنك إخفاؤه. ما كيتحذفش: يمكنك إظهاره فأي وقت.',
  'Nombre, descripción y alérgenos': 'الاسم والوصف ومسببات الحساسية',
  'Descripción y alérgenos': 'الوصف ومسببات الحساسية',
  Descripción: 'الوصف (بالإسبانية)',
  'Qué lleva, en una frase': 'مكونات الطبق فجملة واحدة',
  'Alérgenos que lleva': 'مسببات الحساسية فهاد الطبق',
  'Borrar este plato de la carta': 'حذف هاد الطبق من المنيو',

  // La foto
  'Este plato no tiene foto': 'هاد الطبق بدون صورة',
  'Hacer foto': 'التقاط صورة',
  'Del móvil': 'من الهاتف',
  'Subiendo la foto…': 'جاري إرسال الصورة…',
  'Muévela con el dedo para centrar el plato': 'حرّك الصورة بأصبعك باش يكون الطبق فالوسط',
  'Mueve la foto con el dedo o con las flechas': 'حرّك الصورة بأصبعك أو بالأسهم',
  Centrar: 'ضبط الصورة',
  'Ya está': 'تم',
  'Ese archivo no es una foto. Elige otro.': 'هاد الملف ماشي صورة. المرجو اختيار ملف آخر.',
  'No se ha podido subir la foto. Mira si tienes internet y prueba otra vez.':
    'لم يتم إرسال الصورة. تأكد من الاتصال بالأنترنت وحاول مرة أخرى.',

  // Horario
  'El horario de cada semana. Toca un día para cambiarlo.': 'أوقات العمل ديال كل أسبوع. اضغط على أي يوم لتعديله.',
  hoy: 'اليوم',
  Cerrado: 'مغلق',
  Abierto: 'مفتوح',
  '{0} a {1}': 'من {0} إلى {1}',
  '¿Cierras por fiesta o vacaciones?': 'غادي تغلق بسبب عيد أو عطلة؟',
  'Ponlo en Días cerrados': 'سجّلها فـ «أيام الإغلاق»',
  '¿Abres los {0}?': 'واش كتفتح يوم {0}؟',
  Abre: 'وقت الفتح',
  Cierra: 'وقت الإغلاق',
  '{0} media hora antes': '{0}: نصف ساعة قبل',
  '{0} media hora después': '{0}: نصف ساعة بعد',
  'Poner lo mismo en otros días': 'تطبيق نفس الأوقات على أيام أخرى',
  Lunes: 'الاثنين',
  Martes: 'الثلاثاء',
  Miércoles: 'الأربعاء',
  Jueves: 'الخميس',
  Viernes: 'الجمعة',
  Sábado: 'السبت',
  Domingo: 'الأحد',

  // Días cerrados. Los motivos, como salen en la web en árabe (MOTIVOS, en Dias.tsx).
  'Toca un día para cerrarlo o para ponerle otro horario.': 'اضغط على أي يوم لإغلاقه أو لتغيير أوقات العمل ديالو.',
  Calendario: 'التقويم',
  'Mes anterior': 'الشهر السابق',
  'Mes siguiente': 'الشهر التالي',
  'Otro horario': 'أوقات مختلفة',
  'Cierra cada semana': 'مغلق كل أسبوع',
  'Hoy está cerrado': 'المطعم مغلق اليوم',
  '¿Hoy no abres?': 'واش غادي تغلق اليوم؟',
  'Cambiar el día de hoy': 'تعديل أوقات اليوم',
  'Cerrar hoy': 'إغلاق اليوم',
  'Lo que viene': 'التواريخ القادمة',
  'Sin fecha': 'بدون تاريخ',
  'Desde el {0}': 'ابتداءً من {0}',
  'Del {0} al {1}': 'من {0} إلى {1}',
  '¿Qué pasa ese día?': 'حالة المطعم فهاد اليوم',
  '¿Qué pasa esos días?': 'حالة المطعم فهاد الأيام',
  'Como siempre': 'كالمعتاد',
  '¿Hasta qué día?': 'إلى أي يوم؟',
  'Un día menos': 'تنقيص يوم',
  'Un día más': 'زيادة يوم',
  'Solo ese día': 'هاد اليوم فقط',
  '¿Por qué? Si lo pones, sale en la web': 'السبب (اختياري، كيظهر فالموقع)',
  Navidad: 'عيد الميلاد',
  'Año Nuevo': 'رأس السنة',
  Vacaciones: 'عطلة',
  Ramadán: 'رمضان',
  'Fin del Ramadán': 'عيد الفطر',
  'Fiesta del Cordero': 'عيد الأضحى',
  'Fiesta local': 'عيد محلي',
  'Otra cosa': 'سبب آخر',
  'Escribe el motivo': 'اكتب السبب (بالإسبانية)',
  'Por ejemplo, reforma': 'مثلًا: Reforma',

  // Redes
  'Salen abajo del todo en la web. Toca una para ponerla o para cambiar de cuenta.':
    'كتظهر فأسفل الموقع. اضغط على أي شبكة باش تضيفها أو تغيّر الحساب.',
  'No está en la web': 'غير ظاهرة فالموقع',
  Cambiar: 'تغيير',
  Poner: 'إضافة',
  'Tu usuario de {0}, o el enlace': 'اسم الحساب ديالك فـ {0}، أو الرابط',
  'También puedes pegar el enlace de tu perfil de {0}.': 'يمكنك أيضًا لصق رابط الحساب ديالك فـ {0}.',
  'Lo más fácil es pegar el enlace de tu página. En la aplicación de Facebook, entra en ella, toca Compartir y luego Copiar enlace.':
    'الأسهل هو لصق رابط الصفحة ديالك. فتطبيق فيسبوك، ادخل للصفحة، اضغط على «مشاركة» (Compartir) ثم على «نسخ الرابط» (Copiar enlace).',
  'En la web saldrá': 'غادي يظهر فالموقع هكذا',
  'Tócalo y mira si se abre tu cuenta': 'اضغط عليه للتأكد أنه الحساب ديالك',
  'Quitar {0} de la web': 'إزالة {0} من الموقع',

  // Lista de cambios
  Plato: 'طبق',
  'Plato sin nombre': 'طبق بدون اسم',
  'Plato nuevo en {0}, {1}': 'طبق جديد فـ {0}، {1}',
  'Borrado de {0}': 'حذف من {0}',
  'Ya no sale en la carta': 'إخفاء من المنيو',
  'Vuelve a salir en la carta': 'إظهار فالمنيو',
  'Foto nueva': 'صورة جديدة',
  'Foto centrada de otra manera': 'تعديل وضعية الصورة',
  'Descripción nueva': 'وصف جديد',
  'Sin descripción': 'بدون وصف',
  'Alérgenos: {0}': 'مسببات الحساسية: {0}',
  'Sin alérgenos': 'بدون مسببات الحساسية',
  'Otros datos': 'بيانات أخرى',
  'Se abre como siempre': 'أوقات العمل المعتادة',
  'Fuera de la web': 'إزالة من الموقع',
}

/** Por qué no vale un usuario (los nombres, en FALLOS de src/lib/redes.js). {0} es la red. */
export const FALLOS_RED_AR = {
  otraRed: 'هاد الرابط خاص بـ {1}، وليس بـ {0}.',
  noEsDeLaRed: 'هاد الرابط غير تابع لـ {0}.',
  portada: 'هاد الرابط كيفتح الصفحة الرئيسية ديال {0}. المرجو إضافة اسم الحساب ديالك.',
  sinUsuario: 'هاد الرابط لا يحتوي على اسم الحساب. المرجو كتابته كما يظهر فالحساب ديالك فـ {0}.',
  espacios: 'اسم الحساب يُكتب بدون فراغات. المرجو كتابته كما يظهر فالحساب ديالك فـ {0}.',
  formato: '«{1}» لا يمكن أن يكون اسم حساب فـ {0}. المرجو التأكد من الكتابة.',
}

/** Los meses como se dicen en Marruecos (ماي, يوليوز, غشت…), no los de Oriente. */
export const MESES_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'ماي',
  'يونيو',
  'يوليوز',
  'غشت',
  'شتنبر',
  'أكتوبر',
  'نونبر',
  'دجنبر',
]

/** En árabe el plural cambia con el dos y otra vez a partir de once. */
const contar = (n: number, uno: string, dos: string, pocos: string, muchos: string) =>
  n === 1 ? uno : n === 2 ? dos : n <= 10 ? pocos : muchos
export const cambiosAr = (n: number) => contar(n, 'تغيير واحد', 'تغييران', `${n} تغييرات`, `${n} تغييرًا`)
export const sinPublicarAr = (n: number) => contar(n, 'لم يُنشر بعد', 'لم يُنشرا بعد', 'لم تُنشر بعد', 'لم يُنشر بعد')
export const diasAr = (n: number) => contar(n, 'يوم واحد', 'يومان', `${n} أيام`, `${n} يومًا`)
