import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Some npm mirrors ship lucide-react without its ESM entry point. When a local
// CommonJS bundle is present, point Vite at it so the production build always
// resolves the package. On a clean install (Vercel) the normal ESM entry is
// used and no alias is applied.
const localLucideBundle = fileURLToPath(
  new URL('./node_modules/lucide-react/dist/cjs/lucide-react.js', import.meta.url)
);

const lucideAlias = existsSync(localLucideBundle)
  ? [{ find: /^lucide-react$/, replacement: localLucideBundle }]
  : [];

// Read the API port from the server env file so the dev proxy always follows
// the server configuration. This prevents the classic "client calls port 5000
// but the API is on 5010" problem if PORT changes. Both folder names are
// checked because the project has been published as both `server/` and
// `Invserver/`.
function readServerPort() {
  const candidates = ['../Invserver/.env', '../server/.env'];
  for (const relative of candidates) {
    try {
      const envPath = fileURLToPath(new URL(relative, import.meta.url));
      const env = readFileSync(envPath, 'utf8');
      const match = env.match(/^\s*PORT\s*=\s*["']?(\d+)/m);
      if (match) return Number(match[1]);
    } catch {
      // Env files are optional (Vercel provides environment variables).
    }
  }
  return 5000;
}

const apiTarget = process.env.VITE_API_PROXY || `http://127.0.0.1:${readServerPort()}`;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: lucideAlias,
  },
  server: {
    // `true` listens on all interfaces so the dev server also works when the
    // project is opened from another device on the LAN.
    host: true,
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
