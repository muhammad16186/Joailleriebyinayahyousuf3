import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {defineConfig} from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies standalone media and PWA files that Vite does not bundle.
      {
        name: 'copy-static-site-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }

          const staticExtensions = new Set([
            '.jpg',
            '.jpeg',
            '.png',
            '.webp',
            '.mp4',
            '.pdf',
          ]);
          const distMediaDir = path.resolve(distDir, 'assets/joaillerie');
          fs.mkdirSync(distMediaDir, {recursive: true});

          for (const entry of fs.readdirSync(__dirname, {withFileTypes: true})) {
            if (!entry.isFile()) {
              continue;
            }
            const extension = path.extname(entry.name).toLowerCase();
            if (staticExtensions.has(extension) && entry.name !== 'apple-touch-icon.png') {
              fs.copyFileSync(
                path.resolve(__dirname, entry.name),
                path.resolve(distMediaDir, entry.name),
              );
            }
          }

          for (const fileName of [
            'service-worker.js',
            'apple-touch-icon.png',
            'pwa-192x192.png',
            'pwa-512x512.png',
            'pwa-maskable-512x512.png',
          ]) {
            const source = path.resolve(__dirname, fileName);
            if (fs.existsSync(source)) {
              fs.copyFileSync(source, path.resolve(distDir, fileName));
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: [
        'react',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'react-dom',
        'react-dom/client',
        'lucide-react',
        'qrcode.react',
      ],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
