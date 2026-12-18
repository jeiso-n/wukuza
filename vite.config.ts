import 'dotenv/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { createApp } from './server/app';
import { loadConfig } from './server/config/env';
import { createDatabase } from './server/db/pool';
import { createLogger } from './server/logging/logger';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        // Development API: mount the real Express application so `/api/*`
        // behaves exactly as it does in production (no duplicated route logic).
        name: 'wukuza-api-middleware',
        configureServer(server) {
          const config = loadConfig();
          const logger = createLogger({
            level: config.logging.level,
            base: { service: 'wukuza-api', env: config.env },
          });
          const db = config.database.url
            ? createDatabase({
                url: config.database.url,
                ssl: config.database.ssl,
                poolMax: config.database.poolMax,
                logger: logger.child({ component: 'database' }),
              })
            : null;
          const apiApp = createApp({ config, logger, db });

          server.middlewares.use((req, res, next) => {
            if (req.url && req.url.startsWith('/api/')) {
              // Express upgrades the raw Node request to its Request type when
              // the app handles it, so the cast is only a TypeScript boundary.
              apiApp(
                req as unknown as Request,
                res as unknown as Response,
                next as NextFunction
              );
              return;
            }
            next();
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
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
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
