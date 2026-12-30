import { defineConfig } from 'astro/config';
import { site } from './src/data/negocio.js';
export default defineConfig({ site: site.url, build: { inlineStylesheets: 'always' }, devToolbar: { enabled: false } });
