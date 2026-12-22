import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateKuzavaneAiReply, getAiConfigurationStatus } from './aiService';
import { createWukuzaApiApp } from './app';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createAiRouter() {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  router.get('/status', (_req, res) => {
    res.json(getAiConfigurationStatus());
  });

  router.post('/chat', async (req, res) => {
    const result = await generateKuzavaneAiReply(req.body);
    if (!result.ok) {
      res.status(result.status).json({
        error: result.code,
        message: result.message,
      });
      return;
    }
    res.json(result);
  });

  return router;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const port = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(__dirname, '../dist');
  const ctx = createWukuzaApiApp();
  const { app } = ctx;

  app.use(express.static(distDir));
  app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });

  ctx.ready
    .then(async () => {
      const dbStatus = await ctx.repo.getStatus();
      const aiStatus = getAiConfigurationStatus();
      app.listen(port, '0.0.0.0', () => {
        console.log(
          `WUKUZA Huawei Backend running on http://localhost:${port} ` +
            `(DB: ${dbStatus.engine}, AI: ${aiStatus.configured ? aiStatus.provider : 'unconfigured'})`
        );
      });
    })
    .catch((err) => {
      console.error('Failed to initialize WUKUZA server:', err);
      process.exit(1);
    });
}
