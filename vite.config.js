import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The cabinet (React) lives in /web. The Node server (grading API) runs on :3000;
// in dev, Vite proxies /api to it. `npm run build` outputs web/dist, which server.js serves.
export default defineConfig({
  root: 'web',
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } },
  build: { outDir: 'dist', emptyOutDir: true }
});
