// The world's own pages, for trying things: `npm run dev`, then /webgpu.html, /tools/kit/sheet.html and the other pages in tools/.
import { defineConfig } from 'vite';
import { scilly } from './vite.js';

export default defineConfig({ plugins: [scilly()] });
