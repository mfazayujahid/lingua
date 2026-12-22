import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (_err, req, res) => {
            if (!res || 'headersSent' in res && res.headersSent) return;
            if ('writeHead' in res) {
              const isHealth = req.url?.startsWith('/api/health');
              res.writeHead(isHealth ? 200 : 503, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify(
                  isHealth
                    ? { status: 'offline', backendAvailable: false }
                    : { error: 'Backend offline', offline: true }
                )
              );
            }
          });
        }
      }
    }
  }
});
