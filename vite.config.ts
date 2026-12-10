import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {generateKuzavaneAiReply, getAiConfigurationStatus} from './server/aiService';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'kuzavane-server-ai-middleware',
        configureServer(server) {
          server.middlewares.use('/api/ai/status', (req, res, next) => {
            if (req.method !== 'GET') return next();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(getAiConfigurationStatus()));
          });
          server.middlewares.use('/api/ai/chat', (req, res, next) => {
            if (req.method !== 'POST') return next();
            let raw = '';
            req.on('data', (chunk) => {
              raw += chunk;
              if (raw.length > 65536) {
                req.destroy();
              }
            });
            req.on('end', async () => {
              res.setHeader('Content-Type', 'application/json');
              try {
                const parsed = raw ? JSON.parse(raw) : {};
                const result = await generateKuzavaneAiReply(parsed);
                if (!result.ok) {
                  res.statusCode = result.status;
                  res.end(JSON.stringify({error: result.code, message: result.message}));
                  return;
                }
                res.statusCode = 200;
                res.end(JSON.stringify(result));
              } catch {
                res.statusCode = 400;
                res.end(
                  JSON.stringify({
                    error: 'INVALID_JSON',
                    message: 'Request body must be valid JSON.',
                  })
                );
              }
            });
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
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
      // Permit Cloudflare Quick Tunnel hostnames; these change when a tunnel is recreated.
      allowedHosts: ['.trycloudflare.com'],
    },
  };
});
