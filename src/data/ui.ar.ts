/**
 * Textos sueltos de la interfaz en árabe, por su original en castellano:
 * `t('Llamar', 'Trucar')` busca aquí 'Llamar'. Si falta uno, sale en
 * castellano. PENDIENTE: revisión del árabe por el titular.
 */
export const uiAr: Record<string, string> = {
  // Navegación
  Inicio: 'الرئيسية',
  Carta: 'القائمة',
  'El local': 'المطعم',
  Reseñas: 'التقييمات',
  'Navegación principal': 'التنقل الرئيسي',
  'Navegación móvil': 'التنقل على الهاتف',
  'Abrir menú': 'افتح قائمة التنقل',
  'Cerrar menú': 'أغلق قائمة التنقل',
  'Acciones rápidas': 'إجراءات سريعة',
  'Saltar al contenido': 'انتقل إلى المحتوى',

  // Acciones
  'Reservar mesa': 'احجز طاولة',
  'Ver la carta': 'شاهد القائمة',
  'Ver toda la carta': 'شاهد القائمة كاملة',
  'Ver en la carta': 'شاهده في القائمة',
  'Leer las reseñas': 'اقرأ التقييمات',
  Llamar: 'اتصل',
  'Llamar al': 'اتصل على',
  'Llamar para pedir': 'اتصل للطلب',
  'Llamar para reservar': 'اتصل للحجز',
  'Pedir en': 'اطلب عبر',
  'Cómo llegar': 'كيف تصل إلينا',
  'Abrir en Google Maps': 'افتح في Google Maps',
  'Ver la ficha en Google': 'شاهد الصفحة على Google',

  // Portada
  'Cocina marroquí halal en El Vendrell': 'مطبخ مغربي حلال في El Vendrell',
  ', restaurante halal en El Vendrell': '، مطعم حلال في El Vendrell',
  // Sello circular: en letra latina, porque el árabe no se une bien sobre una curva en SVG.
  'Cocina marroquí · Halal · El Vendrell ·': 'Ambar · Halal · Maroc · El Vendrell ·',
  'Tajín de carne con ciruelas, cuscús y té verde, en Ambar.': 'طاجين باللحم والبرقوق وكسكس وشاي أخضر في Ambar.',
  'sobre 5': 'من 5',
  'sobre 5 en Google': 'من 5 على Google',
  reseñas: 'تقييمًا',
  'reseñas en Google': 'تقييمًا على Google',
  desde: 'ابتداءً من',
  Consultar: 'اسأل عن السعر',
  Tajín: 'طاجين',
  'Cuscús los viernes': 'كسكس يوم الجمعة',
  Parrilla: 'مشاوي',
  'Pescado y marisco': 'أسماك ومأكولات بحرية',
  Tacos: 'تاكوس',
  Pizzas: 'بيتزا',
  Batidos: 'عصائر مخفوقة',
  'Té verde': 'شاي أخضر',
  '100 % halal': 'حلال 100 %',
  'Tajines y cuscús': 'طاجين وكسكس',
  'Batidos y té': 'عصائر وشاي',
  'Fotos reales del restaurante.': 'صور حقيقية من المطعم.',
  Dónde: 'أين',
  Cuándo: 'متى',

  // Horario
  Horario: 'أوقات العمل',
  'Abierto ahora, cierra a las 24:00': 'مفتوح الآن، نغلق في 24:00',
  'En festivos el horario puede cambiar. Llámanos si vienes desde lejos.':
    'قد تتغيّر الأوقات في أيام العطل. اتصل بنا إن كنت قادمًا من بعيد.',
  'Horario semanal de': 'أوقات العمل الأسبوعية لـ',
  hoy: 'اليوم',
  Cerrado: 'مغلق',
  De: 'من',
  a: 'إلى',
  'Desde las': 'ابتداءً من',
  'cierre por confirmar': 'وقت الإغلاق غير مؤكد',
  'Por confirmar': 'غير مؤكد',
  'Solo los viernes.': 'يوم الجمعة فقط.',
  'Se prepara ese día y se sirve mientras dure la olla.': 'نحضّره في ذلك اليوم ونقدّمه حتى نفاد الكمية.',

  // Carta
  'La carta': 'قائمة الطعام',
  'Categorías de la carta': 'أقسام القائمة',
  'Buscar un plato en la carta': 'ابحث عن طبق في القائمة',
  Limpiar: 'مسح',
  'No hay platos que coincidan. Prueba con otra palabra.': 'لا توجد أطباق مطابقة. جرّب كلمة أخرى.',
  'Solo viernes': 'الجمعة فقط',
  'Foto por confirmar': 'صورة في انتظار التأكيد',
  'Menú +2 €': 'وجبة بزيادة 2 €',
  'Por persona': 'للشخص الواحد',
  'A consultar': 'اسأل عن السعر',

  // El local
  'Todo lo práctico': 'كل ما يهمّك لزيارتك',
  'Mapa para llegar a': 'خريطة الوصول إلى',
  'Restaurante Halal Ambar': 'مطعم Ambar الحلال',
  'Cargar mapa': 'تحميل الخريطة',
  'Al cargarlo, Google puede usar cookies. Si no quieres, abre el mapa en una pestaña nueva.':
    'عند تحميل الخريطة قد تستخدم Google ملفات تعريف الارتباط. إن لم ترغب في ذلك، افتح الخريطة في صفحة جديدة.',

  // Reseñas
  'Quien viene, repite': 'من يزورنا يعود',
  'Datos de': 'بيانات',
  'Frases del resumen de opiniones de Google. Sin nombres: son las ideas que más se repiten.':
    'عبارات من ملخّص الآراء على Google، بالإسبانية. دون أسماء: هي أكثر الأفكار تكرارًا.',
  'Reseña de Google': 'تقييم من Google',
  'Resumen de Google': 'ملخّص Google',

  // Galería y vídeos
  'Ampliar foto': 'تكبير الصورة',
  'Galería de fotos del restaurante': 'معرض صور المطعم',
  de: 'من',
  'Cerrar galería': 'أغلق المعرض',
  'Foto anterior': 'الصورة السابقة',
  'Foto siguiente': 'الصورة التالية',
  'Cargando el vídeo de': 'جارٍ تحميل فيديو',
  'Vídeo de Instagram': 'فيديو من Instagram',

  // Reserva
  'Prepara tu reserva': 'حضّر حجزك',
  Día: 'اليوم',
  'Elige un día': 'اختر يومًا',
  Hora: 'الساعة',
  Personas: 'عدد الأشخاص',
  'Más de 10': 'أكثر من 10',
  Nombre: 'الاسم',
  '(opcional)': '(اختياري)',
  'Por ejemplo, Fátima…': 'مثلًا: فاطمة…',
  'Preparar la reserva': 'حضّر الحجز',
  'Reservar por WhatsApp': 'احجز عبر واتساب',
  '¿No se ha abierto WhatsApp? Ábrelo aquí:': 'لم يُفتح واتساب؟ افتحه من هنا:',
  'Se abre WhatsApp con el mensaje escrito y solo tienes que enviarlo. La mesa queda reservada cuando te lo confirmamos.':
    'يُفتح واتساب والرسالة مكتوبة، وما عليك إلا إرسالها. تصبح الطاولة محجوزة عندما نؤكد لك ذلك.',
  'Te escribimos lo que tienes que decirnos y nos llamas. La mesa queda reservada cuando te lo confirmamos por teléfono.':
    'نكتب لك ما تقوله لنا ثم تتصل بنا. تصبح الطاولة محجوزة عندما نؤكد لك ذلك عبر الهاتف.',
  'Llámanos y dinos esto:': 'اتصل بنا وقل لنا:',
  'Abrir WhatsApp': 'افتح واتساب',

  // Pie
  Contacto: 'اتصل بنا',
  en: 'على',
  'En festivos puede cambiar.': 'قد تتغيّر في أيام العطل.',
  'Ver el horario completo': 'شاهد أوقات العمل كاملة',
  'La casa': 'مطعمنا',
  'Enlaces del pie': 'روابط أسفل الصفحة',
  'El local y cómo llegar': 'المطعم وكيف تصل إليه',
  'Aviso legal': 'إشعار قانوني (بالإسبانية)',
  'Política de cookies': 'سياسة ملفات الارتباط (بالإسبانية)',

  // Página no encontrada
  'Esta página no está en la carta': 'هذه الصفحة ليست في القائمة',
  'Volver al inicio': 'عد إلى الرئيسية',
  'También puedes': 'يمكنك أيضًا',
  'ver cómo llegar': 'معرفة كيف تصل إلينا',
}

/** «3 أطباق», «12 طبقًا»: en árabe el nombre cambia con el número. */
export function platosAr(n: number): string {
  if (n === 1) return 'طبق واحد'
  if (n === 2) return 'طبقان'
  return n <= 10 ? `${n} أطباق` : `${n} طبقًا`
}
