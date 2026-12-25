<div align="center">

<img src="docs/portada.webp" width="100%" alt="La web de Ambar: la portada en el ordenador y la carta en el móvil">

# Restaurante Halal Ambar

La web de un restaurante marroquí de El Vendrell<br>
y el panel con el que el dueño la cambia desde el móvil.

**[restauranteambarelvendrell.com](https://restauranteambarelvendrell.com)**

[Castellano](https://restauranteambarelvendrell.com) · [Català](https://restauranteambarelvendrell.com/ca) · [العربية](https://restauranteambarelvendrell.com/ar)

![React](https://img.shields.io/badge/React_18-74301a?logo=react&logoColor=f2c77a)
![Vite](https://img.shields.io/badge/Vite_5-74301a?logo=vite&logoColor=f2c77a)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-74301a?logo=tailwindcss&logoColor=f2c77a)
![Sanity](https://img.shields.io/badge/Sanity_7-74301a?logo=sanity&logoColor=f2c77a)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-74301a?logo=cloudflare&logoColor=f2c77a)
![Playwright](https://img.shields.io/badge/Playwright-74301a)

</div>

## Qué hace

<img align="right" src="docs/demo.webp" width="270" alt="Un recorrido por la web en el móvil: la portada, la carta, el buscador y la versión en árabe">

**La carta, con foto en cada plato.** Diez secciones, más de cincuenta platos y un buscador al que le dan igual los acentos, las mayúsculas y las distintas formas de escribir una letra en árabe.

**«Abierto ahora, cierra a las 24:00».** Lo calcula con la hora de Madrid, estés donde estés, y tiene en cuenta los festivos y las vacaciones.

**Reservas por WhatsApp.** El formulario solo ofrece los días y las horas en que se puede venir y deja el mensaje escrito. No guarda nada.

**La nota y las reseñas de Google.** Llegan en directo si se le pone una clave de Google Places. Sin ella, o si Google no contesta, sale la copia guardada y la página no se mueve.

**Sin cookies ni rastreadores.** Las letras se sirven desde el propio dominio y el mapa de Google solo se carga si lo pides, así que no hace falta ningún aviso.

**Rápida y para todo el mundo.** Cada página llega ya escrita en HTML, se maneja entera con el teclado y respeta a quien pide menos movimiento.

<br clear="right"><br>

| Lighthouse, en el móvil | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | :-: | :-: | :-: | :-: |
| [Portada](https://restauranteambarelvendrell.com) | 94 | 100 | 100 | 100 |
| [Carta](https://restauranteambarelvendrell.com/carta) | 97 | 100 | 100 | 100 |
| [Portada en árabe](https://restauranteambarelvendrell.com/ar) | 94 | 100 | 100 | 100 |

<sub>Medido sobre la web publicada el 25 de diciembre de 2026.</sub>

## Tres idiomas, uno al revés

<img src="docs/idiomas.webp" width="100%" alt="La misma página de la carta en castellano, en catalán y en árabe, que se lee de derecha a izquierda">

Castellano, catalán y árabe. Cada idioma tiene su dirección y su propio HTML, con sus etiquetas `hreflang` y su carta en datos estructurados para Google. En árabe se da la vuelta la página entera: el menú, las flechas, los degradados y hasta la cinta que se mueve al bajar.

## El panel del dueño

<img src="docs/panel.webp" width="100%" alt="El panel en el móvil: la carta, el precio de un plato, el aviso de que ya está en la web y el horario en árabe">

Quien lleva un restaurante no tiene tiempo para pelearse con un gestor de contenidos. Este panel está pensado para el pulgar y habla castellano y árabe marroquí.

- Toca un plato, cambia el precio con − y +, le hace una foto o lo esconde si se ha acabado.
- Pone el horario de cada semana, cierra un día suelto o apunta las vacaciones.
- Nada sale hasta que pulsa **Publicar**. Antes ve la lista de cambios, con el precio de antes y el de ahora, y después puede deshacerlo.
- La web se rehace sola en un minuto, más o menos, y el panel no dice «Ya está en la web» hasta que lo ha comprobado.

**Se puede probar sin cuenta.** Es el mismo panel con la carta de verdad, pero publica solo en la memoria del navegador:

```bash
cd studio
npm install
npm run prueba   # http://localhost:3334
```

Cómo se monta desde cero está en [`studio/README.md`](studio/README.md).

## Cómo está hecha

```mermaid
%%{init: {"flowchart": {"rankSpacing": 18, "nodeSpacing": 50, "padding": 8, "wrappingWidth": 320}}}%%
flowchart TB
    panel["El dueño publica en su panel, en Sanity"] --> build["npm run build trae la carta y el horario"]
    build --> web["Cloudflare sirve el HTML y las fotos"]
    google["Reseñas de Google"] --> worker["Un Worker las trae a /api/resenas"]
    web --> cliente(["Quien visita la web"])
    worker --> cliente
```

| Decisión | Por qué |
| --- | --- |
| **La web se compila; no consulta el panel** | Si Sanity se cae, la web sigue igual. Y si no responde al compilar, se usa la última copia buena, que está en el repositorio. |
| **Cada ruta es un HTML completo** | [`prerender.mjs`](scripts/prerender.mjs) pinta las 15 páginas con React y el navegador solo las hidrata. Google y quien tiene mala cobertura ven lo mismo desde el primer momento. |
| **La clave de Google no sale del servidor** | La web pregunta a un [Worker](worker/index.js), que solo contesta a sus propias páginas. |
| **Las fotos se preparan una vez** | [`photos.mjs`](scripts/photos.mjs) las hace en AVIF, WebP y JPG a varios tamaños, y solo toca las nuevas. Mientras llegan se ve una miniatura de 16 px que ya viene dentro de la página. |
| **El panel manda solo lo que cambia** | Si dos personas lo tocan a la vez, [`cambios.ts`](studio/panel/cambios.ts) junta los cambios de las dos en vez de quedarse con los de la última. |
| **Los idiomas, sin librería** | `t('Llamar', 'Trucar')` y una tabla en árabe. El horario se redacta solo en los tres: «Martes a domingo, de 12:30 a 24:00. Lunes cerrado». |

### El diseño

La estrella de ocho puntas viene de la carta impresa del restaurante, y de ahí sale lo demás: terracota y ámbar como sus tajines, los platos dentro de arcos marroquíes y los precios en etiquetas grandes. Los títulos van en Gloock y el texto en Inter. Lo que se mueve lo hace al ritmo del scroll, solo con CSS, y acaba siempre en su sitio.

## Ponerla en marcha

Hace falta Node 22.21 o más nuevo.

```bash
npm install
npm run dev       # http://localhost:5173
```

Para verla como se publica:

```bash
npm run build     # trae lo último del panel y la monta en dist/
npm run preview   # la sirve como Cloudflare, en http://localhost:4173
npm run qa        # la revisa, en otra terminal
```

`npm run qa` abre las 15 páginas en móvil, tableta y ordenador. Busca errores, fotos rotas, enlaces perdidos y peticiones a otros sitios, y después usa el buscador, las preguntas, el mapa y la reserva como lo haría un cliente. La primera vez necesita `npx playwright install chromium`.

<details>
<summary><b>Todos los comandos</b></summary>
<br>

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | La web en desarrollo |
| `npm run build` | Lee el panel, compila y genera el HTML de cada página |
| `npm run preview` | Sirve lo compilado con el mismo motor que Cloudflare |
| `npm run qa` | Revisa la web montada con un navegador de verdad |
| `npm run cms` | Trae la carta, el horario y las redes del panel |
| `npm run photos` | Prepara las fotos nuevas de `public/photos/` |
| `npm run brand` | Hace los iconos y tamaños del logotipo |
| `npm run og` | Hace la imagen que sale al compartir un enlace |
| `npm run carga-sanity` | Prepara la carta y las fotos para llenar un panel nuevo |

</details>

<details>
<summary><b>Qué hay en cada carpeta</b></summary>
<br>

```
src/
  pages/         una página por archivo
  components/    las piezas que se repiten
  data/          carta, textos en los tres idiomas, fichas de las fotos y datos del local
  lib/           horario, reservas, reseñas y datos estructurados, sin nada de pantalla
studio/
  panel/         el panel del dueño (React y TypeScript)
  schemas/       cómo se guardan la carta y el horario en Sanity
worker/          las reseñas de Google
scripts/         todo lo que pasa al compilar
public/photos/   las fotos y sus versiones para la web
```

</details>

La del restaurante está en Cloudflare ([`wrangler.jsonc`](wrangler.jsonc)) y se vuelve a montar sola cada vez que se publica algo en el panel. También funciona en Vercel, con [`vercel.json`](vercel.json) y [`api/resenas.js`](api/resenas.js).

## Autor

Diseño y desarrollo de **Soulaimane El Bouazi** · [studio.soulaimaneelbouazi.com](https://studio.soulaimaneelbouazi.com) · [@selbouazi](https://github.com/selbouazi)

El nombre, el logotipo, los textos y las fotos son del restaurante. En este repositorio, el aviso legal va sin los datos del titular.
