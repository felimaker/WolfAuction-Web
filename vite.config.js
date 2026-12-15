import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        workshop: resolve(__dirname, 'workshop.html'),
        curso: resolve(__dirname, 'curso-wolfauction-eeuu.html'),
        flowForm: resolve(__dirname, 'flow/form.html'),
        flowEvent: resolve(__dirname, 'flow/event-page-wolfauction.html'),
        flowThanks: resolve(__dirname, 'flow/thanks-page-wolfauction.html')
      }
    }
  },
  server: {
    port: 5173,
    open: false
  }
});
