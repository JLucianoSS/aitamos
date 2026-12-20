// @ts-check
import { defineConfig } from 'astro/config';

// Sitio 100% estático: `npm run build` genera la carpeta dist/ lista para subir a Hostinger.
export default defineConfig({
  site: 'https://aitamos.com',
});
