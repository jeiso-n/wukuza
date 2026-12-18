import 'dotenv/config';
import fs from 'node:fs';
import type { Server } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app';
import { ConfigError, loadConfig, type AppConfig } from './config/env';
import { createDatabase, type Database } from './db/pool';
import { createLogger, type Logger } from './logging/logger';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FORCE_SHUTDOWN_TIMEOUT_MS = 10_000;

export interface RunningServer {
  server: Server;
  config: AppConfig;
  logger: Logger;
  db: Database | null;
  shutdown: (signal?: string) => Promise<void>;
}

function listen(
  app: ReturnType<typeof createApp>,
  port: number,
  host: string
): Promise<Server> {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, host);
    const onError = (error: NodeJS.ErrnoException) => {
      server.removeListener('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      resolve(server);
    };
    server.once('error', onError);
    server.once('listening', onListening);
  });
}

export async function startServer(env: NodeJS.ProcessEnv = process.env): Promise<RunningServer> {
  const config = loadConfig(env);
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

  if (db) {
    const health = await db.checkHealth();
    if (health.status === 'up') {
      logger.info('database connected', { latencyMs: health.latencyMs });
    } else {
      logger.warn('database unavailable at startup', {
        latencyMs: health.latencyMs,
        error: health.error,
      });
    }
  } else {
    logger.warn(
      'DATABASE_URL is not configured; database-backed features are disabled and /api/v1/ready will report not_configured'
    );
  }

  const distDir = path.resolve(__dirname, '../dist');
  const app = createApp(
    { config, logger, db },
    { staticDir: fs.existsSync(distDir) ? distDir : undefined }
  );

  let server: Server;
  try {
    server = await listen(app, config.server.port, config.server.host);
  } catch (error) {
    if (db) await db.close().catch(() => undefined);
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'EADDRINUSE') {
      throw new Error(
        `Port ${config.server.port} on ${config.server.host} is already in use. Stop the other process or set PORT to a free port.`
      );
    }
    if (code === 'EACCES') {
      throw new Error(
        `Permission denied while binding ${config.server.host}:${config.server.port}. Use a port above 1024 or run with appropriate permissions.`
      );
    }
    throw error;
  }

  logger.info('server listening', {
    port: config.server.port,
    host: config.server.host,
    staticFrontend: fs.existsSync(distDir),
  });

  let shuttingDown = false;
  const shutdown = async (signal?: string): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info('shutdown initiated', { signal });

    const forceExit = setTimeout(() => {
      logger.error('graceful shutdown timed out; forcing exit');
      process.exit(1);
    }, FORCE_SHUTDOWN_TIMEOUT_MS);
    forceExit.unref();

    await new Promise<void>((resolve) => {
      server.close(() => resolve());
      server.closeIdleConnections();
    });

    if (db) {
      try {
        await db.close();
      } catch (error) {
        logger.warn('error while closing database pool', { error });
      }
    }

    clearTimeout(forceExit);
    logger.info('shutdown complete');
  };

  return { server, config, logger, db, shutdown };
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  startServer()
    .then((running) => {
      const handleSignal = (signal: string) => {
        void running
          .shutdown(signal)
          .then(() => process.exit(0))
          .catch(() => process.exit(1));
      };
      process.on('SIGINT', () => handleSignal('SIGINT'));
      process.on('SIGTERM', () => handleSignal('SIGTERM'));
    })
    .catch((error: unknown) => {
      if (error instanceof ConfigError) {
        console.error(`Configuration error: ${error.message}`);
      } else {
        console.error(error instanceof Error ? error.message : String(error));
      }
      process.exitCode = 1;
    });
}
