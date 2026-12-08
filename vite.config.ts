import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
 /*  base: 'https://ronal-jonel-rojas-roque.github.io/nuestra-historia-kat/', */
  base: '/nuestra-historia-kat/',
});