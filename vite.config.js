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

// Read the API port from server/.env so the dev proxy always follows the
// server configuration. This prevents the classic "client calls port 5000 but
// the API is on 5010" problem if PORT changes.
function readServerPort() {
  try {
    const envPath = fileURLToPath(new URL('../server/.env', import.meta.url));
    const env = readFileSync(envPath, 'utf8');
    const match = env.match(/^\s*PORT\s*=\s*["']?(\d+)/m);
    if (match) return Number(match[1]);
  } catch {
    // server/.env is optional (Vercel provides environment variables)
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
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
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
  },
});
