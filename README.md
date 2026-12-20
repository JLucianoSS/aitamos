# AItamos — landing "La torre"

Landing de AItamos hecha con **Astro**, **GSAP + ScrollTrigger** y **Lenis**.
La página es una torre y una sola cámara la recorre: primero se acerca a la cima con el logo, luego baja por la misma torre piso por piso (cada piso es una sección) y al final llega a la entrada, cuyas puertas se abren para mostrar el contacto.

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
| `src/components/Hero.astro` | El texto del inicio |
| `src/components/World.astro` | El fondo fijo: cielo, ciudad, torre y la capa oscura que se aplica al bajar |
| `src/components/Tower.astro` | El dibujo de la torre (SVG), de la corona a las puertas de la entrada |
| `src/components/floors/` | Un archivo por piso: Control (07), LabIA (06), TallerWeb (05), Estudio (04), Protocolo (03), Archivo (02), Boveda (01), Lobby |
| `src/scripts/tower.ts` | La cámara y todas las animaciones de scroll. La cámara mueve el viewBox del SVG, por eso el zoom se ve nítido |
| `src/styles/global.css` | Colores, tipografías y espacios del manual de marca |

## Antes de publicar, cambia esto

- **WhatsApp y correo:** al inicio de `src/components/floors/Lobby.astro` (`WHATSAPP` y `EMAIL`).
- **Proyectos del piso 02:** en `src/components/floors/Archivo.astro` hay proyectos de ejemplo. Cámbialos por los tuyos.
- **Dominio:** en `astro.config.mjs` (`site`).

## Accesibilidad

Si el visitante tiene activado "reducir movimiento" en su sistema, la página no anima nada y muestra todo en su estado final. En celular las escenas son más simples.
