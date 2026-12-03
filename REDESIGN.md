# Rediseño visual de asídesimple

Rama: `redesign/asi-de-simple` (sale de `feature/reloj-notificaciones`). Un commit por fase. No se ha publicado.

## La idea

El sitio anterior seguía la plantilla de casi todas las agencias de IA: fondo negro, verde neón con degradado, partículas, insignia en píldora y tres tarjetas iguales. El nuevo se ve como una libreta de procesos bien hecha: papel cálido, tinta, notas al margen y un marcatextos amarillo. En lugar de hablar de "inteligencia artificial", el hero enseña un WhatsApp que contesta solo y una hoja que se llena sola.

Lo memorable está en un solo lugar (el hero animado); el resto de las secciones son tranquilas, con una sola sección oscura (Industrias) para dar ritmo.

![Home en escritorio, antes y después](docs/rediseno/home_escritorio_antes_despues.png)

## Decisiones

| Tema | Decisión | Por qué |
|---|---|---|
| Fondo | Papel `#F3EFE6`, una sola sección oscura | Salir del fondo negro que usan los 10 competidores revisados |
| Titulares | **Young Serif** 400, alineados a la izquierda | Serif cálida y menos vista que Fraunces o Instrument Serif |
| Texto | **Manrope** 400/500/700 | Grotesk legible, sin el aire "SaaS" de Inter |
| Datos | **JetBrains Mono**, solo en celdas, nodos de flujo y notas al margen | La mono marca lo que es dato real, no decora títulos |
| Énfasis | Marcatextos amarillo detrás de 1 a 3 palabras | Sustituye al texto con degradado |
| Botón principal | Verde sólido `#1F6B45`, sin brillo | Continuidad con el verde anterior, sin neón |
| Movimiento | Una secuencia en el hero; el resto casi quieto | Con `prefers-reduced-motion` todo se ve en su estado final |
| Nav | Un solo CTA ("Platícanos tu caso", abre WhatsApp de ventas) y un enlace discreto "Mi cuenta" | La cuenta se necesita para cotizar en el catálogo, que avisa al reloj |
| Botón flotante | Uno solo, con menú: WhatsApp de ventas o probar el bot aquí | Antes había dos botones que tapaban contenido en móvil |
| Correo | `innovation@massimple.com.mx` en todo el sitio | Antes había dos correos distintos |
| Testimonios | No se publican; `/opiniones` manda a Casos | Los anteriores no eran de clientes reales |

Se quitaron: canvas de partículas, cursor personalizado, banner de temporada, insignias en píldora, texto con degradado, búsqueda avanzada y Poppins/Roboto.

## Tokens

```css
--paper: #F3EFE6;   --paper-2: #E9E3D6;  --paper-3: #FBF9F4;
--ink: #16150F;     --ink-2: #5A564C;    --line: #D6CFBF;
--brand: #1F6B45;   --highlight: #FFD84A; --night: #121410;
```

Las variables viejas (`--bg`, `--text`, `--surface`, `--brand-green`…) apuntan a estos colores, así el catálogo, el login y el panel de administración quedaron en el tema claro sin reescribirlos.

## Componentes nuevos

| Archivo | Qué hace |
|---|---|
| `components/sitio/Nav.jsx` | Nav fijo, menú móvil a pantalla completa, sesión |
| `components/sitio/Footer.jsx` | Footer con el logo a todo lo ancho |
| `components/sitio/BotonFlotante.jsx` | Botón único con menú (WhatsApp / bot) |
| `components/sitio/Marca.jsx` | Marcatextos que se "pasa" al entrar en pantalla |
| `components/sitio/NotaMargen.jsx` | Notas de libreta con flecha |
| `components/sitio/Preguntas.jsx` | FAQ con `<details>` (home y /nosotros) |
| `components/home/HeroDemo.jsx` | Conversación de WhatsApp + fila de hoja que se llena |
| `components/home/Industrias.jsx` | Pestañas accesibles con flujo n8n por giro |
| `components/home/Servicios.jsx` | Bento con mini chat, mini CRM y gráfica |
| `components/home/GraficaLeads.jsx` | Gráfica de barras con datos de ejemplo, tooltip y teclado |
| `components/home/Casos.jsx` | Muestra solo casos con `autorizado: true` |
| `components/home/Pruebalo.jsx` | Demo de preguntas con estilo WhatsApp |
| `pages/Styleguide.jsx` | `/_styleguide`, solo en desarrollo |

Los textos viven en `src/content/home.js`, `src/content/faq.js` y `src/content/cases.json`.

## Pendientes de contenido (TODO)

1. **Casos reales** en `src/content/cases.json`: cliente, reto, qué se hizo y `autorizado: true` solo con permiso del cliente. Mientras no haya ninguno, la sección muestra un bloque que invita a preguntar.
2. **Cómo cobramos** en `PROCESO.cobro` (`src/content/home.js`). Mientras empiece con `TODO`, no se muestra.
3. **Lista de industrias** y sus ejemplos en `INDUSTRIAS` (`src/content/home.js`).
4. **Foto real del equipo** para /nosotros.
5. **Opiniones reales** (nombre, negocio, foto o logo) para volver a activar /opiniones.

## Verificación

| Prueba | Resultado |
|---|---|
| Lighthouse móvil, home (build de producción en local) | Rendimiento 95 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100 |
| Desborde horizontal a 360, 768 y 1024 px (7 páginas) | Ninguno |
| Un solo `h1` por página | Sí, en las 7 páginas |
| Pruebas funcionales en Chrome (21): pestañas con teclado, demo, FAQ, menú flotante, chat, enlaces a secciones, redirección de /opiniones, login, cotización con teléfono, panel ADMIN | 21 de 21 |
| Consola del navegador | Sin errores de JavaScript |
| `prefers-reduced-motion` | El hero aparece completo y quieto |
| Pruebas del servidor (`npm test`) | 14 de 14 |
| Revisión de código (`/code-review`) | Sin errores en el rediseño; se corrigieron dos detalles del servidor |

No se probó en producción ni en un teléfono físico; todo fue en Chrome local con el servidor y PostgreSQL de la computadora.

![Home en móvil, antes y después](docs/rediseno/home_movil_antes_despues.png)

## Propuesta: arranque en frío de Render (no ejecutada)

Hoy Express sirve el frontend y la API desde el mismo servicio gratuito, que se duerme tras 15 minutos: quien entra directo a una página ve la pantalla de "despertando". Propuesta:

1. Crear un **Static Site** en Render con `npm install && vite build`, carpeta `dist` y la regla de *rewrite* `/* → /index.html`.
2. Dejar el servicio web actual solo para la API y el WebSocket del reloj.
3. Cambiar `API_URL` (`src/utils/authApi.js`) para que en producción apunte al dominio de la API y agregar ese dominio a CORS en el servidor.

Así el sitio carga al instante aunque la API esté dormida; solo el catálogo, el login y /clientes esperarían al servidor (ya tienen estados de carga y reintento).

## Cómo verlo en local

```bash
# terminal 1: servidor (con una base PostgreSQL local en DATABASE_URL)
node server/index.js
# terminal 2: frontend
npx vite
# abrir http://localhost:5173  ·  sistema de diseño: http://localhost:5173/_styleguide
```
