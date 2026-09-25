import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
    // Allow proxied sandbox/preview hosts (e.g. *.e2b.app)
    allowedHosts: true,
  },
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/react') || id.includes('/scheduler')) return 'react';
          if (id.includes('/recharts') || id.includes('/d3-') || id.includes('/victory-')) return 'charts';
          if (id.includes('/@google/')) return 'genai';
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
