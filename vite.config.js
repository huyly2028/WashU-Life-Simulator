import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from https://<user>.github.io/<repo>/,
// so every built asset URL needs the repo name as a prefix.
export default defineConfig({
  base: '/WashU-Life-Simulator/',
  plugins: [react()],
});
