import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-app',
    rollupOptions: { input: fileURLToPath(new URL('./index.app.html', import.meta.url)) },
  },
  server: { open: '/index.app.html' },
});
