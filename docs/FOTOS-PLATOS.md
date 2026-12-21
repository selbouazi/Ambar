# Fotos de la carta

Cada plato de la carta sale en una tarjeta con su foto y su precio. Los que aún no tienen foto muestran un panel de terracota con la estrella. Para añadir una foto: guárdala en `public/photos/`, añade su clave en `src/data/photo-specs.json`, pon `"photo": "clave"` en el plato de `src/data/menu.json` y ejecuta `npm run photos`.

Consejo para las fotos: de una en una, desde arriba o a 45°, con luz de día y sin móviles ni texto encima.

## Con foto (42 + 12 hechas con ChatGPT)

- Entrantes: Alitas de pollo
- Entrantes: Pinchitos de carne / pollo / hígado
- Platos: Tajín de carne
- Platos: Tajín de pollo
- Platos: Cuscús (los viernes)
- Platos combinados: Pinchitos de pollo
- Platos combinados: Pollo asado 1/2
- Tacos: Pollo · Carne picada
- Pescado y marisco: Dorada a la plancha
- Pescado y marisco: Fritura
- Batidos: Batido de aguacate
- Entrantes: Patatas bravas
- Platos: Tajín de cordero
- Pescado y marisco: Gamba a la plancha (1/2 kg)
- Bebidas: Té verde
- Bebidas: Café con leche
- Entrantes: Ensalada marroquí
- Platos: Patas de vaca
- Platos: Carne picada en brasa con ensalada
- Platos: Callos con garbanzos
- Platos combinados: Carne picada
- Hamburguesas: Pollo · Carne picada
- Pizzas: Pizza pequeña
- Pizzas: Pizza mediana
- Pescado y marisco: Lubina a la plancha
- Pescado y marisco: Paella de marisco
- Pescado y marisco: Sardinas o boquerones fritos
- Batidos: Zumo de naranja natural
- Entrantes: Nuggets
- Platos: Salchichas en brasa con ensalada
- Platos combinados: Salchichas
- Platos combinados: Pollo asado entero
- Batidos: Za3za3
- Bebidas: Café solo (banco libre, no es del local)
- Bebidas: Cortado (banco libre, no es del local)
- Bebidas: Latas (banco libre, no es del local)
- Bebidas: Agua pequeña
- Platos: Pollo a la brasa
- Tacos: Ternera (relleno sin confirmar)
- Tacos: Mixto (relleno sin confirmar)
- Bebidas: Energéticas (banco libre, no es del local)
- Bebidas: Agua grande (banco libre, no es del local)

## Hechas con ChatGPT (12)

No eran fotos del local: ChatGPT las generó a partir de fotos reales del local (mismos platos, tablas, cuencos y mesa) porque el titular no tiene tiempo de hacerlas. Originales y referencias en `src/assets/photos/raw/ia-2026-12/`.

- Entrantes: Croquetas / Fingers
- Platos: Carne picada con salsa
- Platos: Bistec en brasa con ensalada
- Platos combinados: Pinchitos de ternera
- Tacos: Marisco (gamba y calamar)
- Hamburguesas: Doble
- Bocadillos: Pechuga de pollo
- Bocadillos: Carne picada
- Bocadillos: Mixto (relleno sin confirmar)
- Bocadillos: Vegetal
- Pescado y marisco: Sopa de marisco
- Batidos: Batido de plátano con leche

Ya no queda ningún plato sin foto.

## Marcadas con «?» (por confirmar)

- Tacos: Ternera
- Tacos: Mixto
- Bebidas: Agua grande

Para quitar el «?», borra `"photoPending": true` del plato en `src/data/menu.json`.
