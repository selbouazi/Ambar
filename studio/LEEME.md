# Panel de Ambar (Sanity)

Desde el panel, el dueño cambia desde el móvil:

- el horario de la semana;
- los festivos, las vacaciones o los días con otro horario;
- la carta: secciones y platos, con su precio, foto, alérgenos y la opción de ocultarlos.

Al publicar un cambio, la web se vuelve a compilar sola en uno o dos minutos.

Las estrellas y las reseñas no están en el panel: salen en directo de Google
(función `api/resenas.js`).

## Cómo funciona

1. El panel guarda los datos en Sanity, en el proyecto que indica `proyecto.json`.
2. Al compilar la web (`npm run build`), `scripts/cms.mjs` los lee y escribe
   `src/data/local.json` y `src/data/menu.json`. Si alguna foto es nueva, la
   baja y la procesa.
3. Si Sanity no responde, la web se compila con lo que ya hay en `src/data/`.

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
   - En Vercel, ve a *Settings* → *Git* → *Deploy Hooks* y crea uno para la rama
     `main`. Copia la URL.
   - En sanity.io/manage, ve a *API* → *Webhooks* → *Create webhook*:
     - URL: la de Vercel.
     - Dataset: `production`.
     - Disparadores: *create*, *update* y *delete*.
     - Filtro: `_type in ["local", "categoria"]`.
     - Método: POST.

## Probarlo en este ordenador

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
3. En Vercel, añade la variable `GOOGLE_PLACES_API_KEY` en *Settings* →
   *Environment Variables* y vuelve a desplegar.

Sin clave, o si Google falla, la web enseña la nota guardada en
`src/data/google.json` y las reseñas de `src/data/site.ts`.

**Coste.** Google no deja guardar sus datos, así que cada visita a la portada o
a la página de reseñas hace una consulta. La carta y el resto de páginas no
consultan nada.

- Las 1.000 primeras consultas del mes son gratis.
- A partir de ahí cuestan unos 25 $ cada 1.000.

Pon una alerta de presupuesto en Google Cloud para enterarte si se pasa.
