# Datos pendientes de confirmar

Todo lo que aparece en la web sale de `src/data/site.ts` y `src/data/menu.json`.
Lo que falta **no se ha inventado**: se muestra solo lo confirmado y queda
pendiente en este documento.

## 1. Horario

Confirmado por el titular el 2 de noviembre de 2026:

- Lunes: cerrado.
- Martes a domingo: de 12:30 a 24:00.

Queda por confirmar:

- Cierre por vacaciones y festivos.
- Si el horario cambia en verano.
- Los desayunos ya no se ofrecen y se han retirado de la web.

## 2. Datos fiscales y legales

- NIF/CIF y razón social del titular.
- Domicilio fiscal, si es distinto del restaurante.
- Datos registrales, si proceden.
- Revisión del aviso legal y de la política de cookies por parte del titular o
  de su asesoría.

## 3. Carta y precios

- Precio de «Croquetas / Fingers»: no están en la carta física (diciembre de 2026); sale «Consultar».
- Precios revisados con la carta física el 17 de diciembre de 2026.
- Confirmar precios de temporada y disponibilidad de pescado fresco.
- Texto de alérgenos: la web remite al personal, pero conviene revisar la
  obligación de información al consumidor.
- Confirmar que los precios incluyen IVA y que la frase «IVA incluido salvo
  error» es correcta.

## 4. Reservas y pedidos

- Política de reservas y de grupos (tamaño máximo, anticipación, menús).
- Número de WhatsApp, si se quiere ofrecer ese canal.
- Plataformas de reparto con las que se trabaja.
- Confirmar el teléfono público: **666 05 55 26**.

## 5. Fotos y marca

- Autorización por escrito para publicar las fotos actuales.
- Foto real de cuscús. Entre las fotos nuevas no hay ninguna; el bloque usa un
  panel de marca y no se etiqueta otro plato como cuscús.
- Original de la portada en 16:9 y al menos 1920 px. La actual tiene 1179 px de
  ancho y puede verse blanda en pantallas grandes.
- Fotos definitivas de terraza, fachada y más interiores.
- Logotipo en vector (SVG, AI o EPS). El logo real ya está integrado en PNG
  desde `favicoin.png`, pero falta la versión vectorial.
- Confirmar el nombre público: «Restaurante Halal Ambar» / «Ambar».

## 6. Publicación

- Dominio definitivo. Ahora `SITE_URL` es
  `https://ambar-nu-two.vercel.app` (en `src/data/direccion.ts`). El sitemap,
  `robots.txt` y las etiquetas se actualizan solos al compilar. El panel
  también la usa: hay que volver a publicarlo (`npm run deploy` en `studio/`).
- Cuenta de despliegue y analítica: la web no incluye cookies propias ni
  analítica. Si se añade, hay que actualizar la política de cookies.
- Confirmar las cuentas de Instagram (`@amb_ar2022`) y TikTok
  (`@restaurantambar`). Se cambian desde el panel, en «Redes».

## 7. Contenido que falta

- Carta física escaneada para un enlace «Ver la carta original». No se dispone
  de ella; por eso no hay enlace.
- Fotos y textos de la terraza.

## 8. Reseñas

- La valoración mostrada es **4,9 · 154 reseñas** con datos de noviembre de
  2026. Es una foto fija: si se quiere actualizar, hay que revisar la ficha de
  Google y cambiar `site.rating` y los textos de `copy.ts` y `index.html`.
- Las reseñas se muestran como extractos. No se inventan estrellas por reseña.
- No se incluye `aggregateRating` en el JSON-LD para no duplicar la valoración
  de Google sin control del titular.

## Añadido en la mejora de diciembre de 2026

- **Reparto a domicilio**: enlace y plataforma (`site.orders.deliveryUrl` y
  `deliveryPlatform`). Mientras estén vacíos, no aparece el botón «Pedir en…».
- **WhatsApp para reservas**: el formulario ya abre WhatsApp con el mensaje
  escrito. Falta comprobar que el 666 05 55 26 recibe WhatsApp; si no, poner
  `site.orders.whatsappConfirmed: false` y la reserva solo ofrecerá llamar.
- **Dominio propio**: cambiar `SITE_URL` en `src/data/direccion.ts` (canonical,
  hreflang, sitemap, Open Graph y el panel salen de ahí).
- **Fotos de platos**: la carta solo tiene foto en tajín de carne, tajín de
  pollo, cuscús y té verde (fotos reales del local). El resto necesita foto
  real del plato; la del cuscús enviada por el titular mide 361 px y solo sirve
  para la miniatura.
- **Halal, datos que faltan**: de dónde viene la carne, qué certificado tiene y
  si se sirve alcohol. Con eso se completa la primera pregunta frecuente
  (`info.faq` en `copy.ts`, `copy.ca.ts` y `copy.ar.ts`); ahora remite al teléfono.
- **Más reseñas**: solo hay 3 de Google copiadas. Hacen falta 3–5 más, con el
  texto literal y el autor (`reviews` en `src/data/site.ts`).
- **Árabe (`/ar`)**: traducción hecha para la web, pendiente de revisión por el
  titular: `src/data/copy.ar.ts`, `src/data/menu.ar.ts`, `src/data/ui.ar.ts`,
  `SITE_AR` en `src/i18n.jsx`, los mensajes de `lib/hours.ts` y `Reserva.jsx`, y
  `altAr` en `photo-specs.json`. Las reseñas y las páginas legales se quedan en
  castellano. La letra árabe es la de cada sistema; falta elegir una propia.
- **Catalán (`/ca`)**: traducción hecha para la web, pendiente de revisión por
  el titular: `src/data/copy.ca.ts`, `src/data/menu.ca.ts`, `altCa` en
  `photo-specs.json` y los textos `t('…', '…')` de los componentes. Las
  reseñas y las páginas legales se quedan en castellano.
