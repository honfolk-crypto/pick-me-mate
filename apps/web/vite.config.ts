import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In development the API runs on :3001; in production nginx proxies /api to it.
export default defineConfig({
  plugins: [react()],
  // When the site was built: pictures of saved builds kept in the browser are drawn again after an update.
  define: { __BUILT__: JSON.stringify(Date.now().toString(36)) },
  server: { port: 5173, proxy: { '/api': 'http://localhost:3001' } },
  // The 3D view (three.js, ~600 kB) is its own chunk and loads only when it is first shown.
  build: { chunkSizeWarningLimit: 700 },
});
