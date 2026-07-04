import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

function getDevHost(): string {
  const host = process.env.CONTROL_UI_DEV_HOST || '127.0.0.1';
  const allowPublic = process.env.ALLOW_PUBLIC_BIND === 'true';
  const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';
  if (!allowPublic && !isLocal) {
    throw new Error(
      `Refusing to bind CONTROL_UI_DEV_HOST=${host}. Set ALLOW_PUBLIC_BIND=true only after explicit operator review.`
    );
  }
  return host;
}

function getDevPort(): number {
  const raw = process.env.CONTROL_UI_DEV_PORT;
  if (!raw) {
    return 5173;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 5173;
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      host: getDevHost(),
      port: getDevPort(),
    },
  };
});
