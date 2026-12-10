import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateKuzavaneAiReply, getAiConfigurationStatus } from './aiService';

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
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(__dirname, '../dist');

  app.use('/api/ai', createAiRouter());
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });

  app.listen(port, '0.0.0.0', () => {
    const status = getAiConfigurationStatus();
    console.log(
      `Kuzavane server running on http://localhost:${port} (AI configured: ${status.configured})`
    );
  });
}
