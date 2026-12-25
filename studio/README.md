# Panel de Ambar

El dueño lo abre en el móvil, en español o en árabe marroquí, y cambia:

- **Carta**: el precio, la foto, el nombre, la descripción y los alérgenos de
  cada plato; también puede esconder un plato, añadirlo o borrarlo.
- **Horario**: a qué hora abre y cierra cada día de la semana.
- **Días cerrados**: festivos, vacaciones o días con otro horario.
- **Redes**: su cuenta de Instagram, TikTok, Facebook y X. Las que deja vacías
  no salen en la web.

Nada cambia en la web hasta que pulsa *Publicar*. Después, la web se actualiza
sola en un minuto más o menos y el panel avisa cuando ya está.

Las estrellas y las reseñas no están en el panel: salen en directo de Google
(`worker/index.js`).

## Verlo sin cuenta

```
cd studio
npm install
npm run prueba
```

Abre http://localhost:3334. Es el mismo panel, con la carta de verdad, pero
publica solo en la memoria del navegador: se puede tocar todo sin miedo.

## Cómo funciona

1. El panel guarda los datos en Sanity, en el proyecto que indica `proyecto.json`.
2. Al compilar la web (`npm run build`), `scripts/cms.mjs` los lee y escribe
   `src/data/local.json` y `src/data/menu.json`. Si alguna foto es nueva, la
   baja y la procesa. También escribe `publicado.json`, con la fecha de lo
   último que lleva la web: así sabe el panel que el cambio ya está.
3. Si Sanity no responde, la web se compila con lo que ya hay en `src/data/`.

El panel (`panel/`) es una pantalla propia dentro de Sanity. El editor de
Sanity sigue detrás, en *Modo avanzado*, al final de cada pantalla: ahí se
cambian los nombres de las secciones o las traducciones.

| Qué | Archivo |
|---|---|
| Pantallas | `panel/Carta.tsx`, `Horario.tsx`, `Dias.tsx` y `Redes.tsx` |
| Ventanas, botones «− valor +» y avisos | `panel/piezas.tsx` |
| Qué ha cambiado y qué se manda a Sanity | `panel/cambios.ts` |
| Guardar a medias, publicar y deshacer | `panel/tienda.ts` |
| Textos en árabe | `panel/textos.ar.ts` |
| Colores y tamaños | `panel/panel.css` |

**Cambiar un texto.** El castellano se escribe en la pantalla, dentro de
`t('…')`, y su árabe en `textos.ar.ts`. Si falta la traducción, no compila.

**Añadir otra red social.** Se pone en la lista de `src/lib/redes.js` y se
dibuja su icono en `src/components/Icons.jsx` y en `panel/Iconos.tsx`.

## Puesta en marcha (una vez)

1. **Instalar y entrar.** `sanity login` abre el navegador; si no tienes cuenta,
   se crea ahí mismo (el plan gratis basta).
   ```
   cd studio
   npm install
   npx sanity login
   ```
2. **Crear el proyecto.** Copia el código que sale tras `ID:` en `proyecto.json`
   → `projectId`. El dataset tiene que ser público, porque la web lo lee sin clave.
   ```
   npx sanity projects create "Ambar" --dataset=production --dataset-visibility=public
   ```
3. **Cargar la carta y las fotos que ya tiene la web.** Desde la raíz:
   ```
   npm run carga-sanity
   cd studio
   npm run cargar
   ```
   `cargar` no pisa lo que ya exista en el panel, así que repetirlo no borra
   cambios.
4. **Publicar el panel.** Ejecuta `npm run deploy` dentro de `studio/`. Queda en
   `https://<studioHost>.sanity.studio`. Si ese nombre está cogido, cámbialo en
   `proyecto.json`.
5. **Invitar al dueño.** En sanity.io/manage, entra en el proyecto y luego en
   *Members* → *Invite*. En el plan gratis, todos los miembros son
   administradores.
6. **Que la web se actualice sola al publicar.**
   - En Cloudflare, entra en el proyecto `web` y ve a *Settings* → *Builds* →
     *Deploy Hooks*. Crea uno para la rama `main` y copia la URL.
   - En sanity.io/manage, ve a *API* → *Webhooks* → *Create webhook*:
     - URL: la de Cloudflare.
     - Dataset: `production`.
     - Disparadores: *create*, *update* y *delete*.
     - Filtro: `_type in ["local", "categoria"]`.
     - Método: POST.

## Probarlo en este ordenador

Esto ya es el panel de verdad: lo que publiques sale en la web.

1. En `studio/`, ejecuta `npm run dev` y abre http://localhost:3333. Cambia un
   precio y pulsa *Publicar*.
2. En la raíz, ejecuta `npm run cms` (trae lo publicado) y `npm run dev`. El
   precio nuevo sale en http://localhost:5173/carta.

`npm run cms` cambia `src/data/menu.json` y `src/data/local.json`. Si solo era
una prueba, deshaz el cambio en el panel y vuelve a ejecutarlo.

## Reseñas de Google en directo

1. Ve a Google Cloud. Crea un proyecto, activa la facturación y activa la API
   **Places API (New)**.
2. Crea una clave de API y limítala a *Places API (New)*.
3. En Cloudflare, entra en el proyecto `web`, ve a *Settings* → *Variables and
   Secrets* y añade `GOOGLE_PLACES_API_KEY` como secreto.

Sin clave, o si Google falla, la web enseña la nota guardada en
`src/data/google.json` y las reseñas de `src/data/site.ts`.

**Coste.** Google no deja guardar sus datos, así que cada visita a la portada o
a la página de reseñas hace una consulta. La carta y el resto de páginas no
consultan nada.

- Las 1.000 primeras consultas del mes son gratis.
- A partir de ahí cuestan unos 25 $ cada 1.000.

Pon una alerta de presupuesto en Google Cloud para enterarte si se pasa.
