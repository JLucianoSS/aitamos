# AItamos — landing "La torre"

Landing de AItamos hecha con **Astro**, **GSAP + ScrollTrigger** y **Lenis**.
La página es una torre: arriba ves la ciudad de noche y la torre con el logo, al bajar la cámara sube a la cima y entra, y luego desciendes en ascensor piso por piso. Cada piso es una sección.

## Cómo correrlo en tu compu

Necesitas Node.js 22 o más nuevo (descárgalo en nodejs.org).

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:4321
```

## Subirlo a Hostinger

```bash
npm run build
```

Eso crea la carpeta `dist/`. Sube **el contenido** de `dist/` a la carpeta `public_html` de tu hosting (con el Administrador de archivos de hPanel o por FTP). Es un sitio estático: no necesitas activar Node.js en Hostinger.

## Dónde está cada cosa

| Archivo | Qué es |
| --- | --- |
| `src/pages/index.astro` | El orden de los pisos |
| `src/floors.ts` | La lista de pisos que usa el indicador de ascensor |
| `src/components/Hero.astro` | La escena inicial: cielo, ciudad y torre |
| `src/components/Tower.astro` | El dibujo de la torre (SVG) |
| `src/components/Elevator.astro` | El indicador de piso fijo a la derecha |
| `src/components/Shaft.astro` | El "viaje en ascensor" entre pisos |
| `src/components/floors/` | Un archivo por piso: Control (07), LabIA (06), TallerWeb (05), Estudio (04), Protocolo (03), Archivo (02), Boveda (01), Lobby |
| `src/scripts/tower.ts` | Todas las animaciones de scroll |
| `src/styles/global.css` | Colores, tipografías y espacios del manual de marca |

## Antes de publicar, cambia esto

- **WhatsApp y correo:** al inicio de `src/components/floors/Lobby.astro` (`WHATSAPP` y `EMAIL`).
- **Proyectos del piso 02:** en `src/components/floors/Archivo.astro` hay proyectos de ejemplo. Cámbialos por los tuyos.
- **Dominio:** en `astro.config.mjs` (`site`).

## Accesibilidad

Si el visitante tiene activado "reducir movimiento" en su sistema, la página no anima nada y muestra todo en su estado final. En celular las escenas son más simples.
