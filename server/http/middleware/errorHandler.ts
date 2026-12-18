import type { ErrorRequestHandler } from 'express';
import { isAppError } from '../../errors/AppError';
import type { Logger } from '../../logging/logger';

interface BodyParserError {
  type?: string;
  status?: number;
  statusCode?: number;
  message?: string;
}

function resolveError(error: unknown): {
  status: number;
  code: string;
  message: string;
  details?: unknown;
} {
  if (isAppError(error)) {
    return {
      status: error.statusCode,
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  if (error instanceof Error) {
    const parserError = error as Error & BodyParserError;
    if (parserError.type === 'entity.parse.failed') {
      return { status: 400, code: 'INVALID_JSON', message: 'Request body must be valid JSON.' };
    }
    if (parserError.type === 'entity.too.large') {
      return {
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body exceeds the allowed size.',
      };
    }
  }

  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred. Please try again later.',
  };
}

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    const resolved = resolveError(error);
    const requestId = req.requestId;

    if (resolved.status >= 500) {
      logger.error('request failed', {
        requestId,
        method: req.method,
        path: req.path,
        status: resolved.status,
        code: resolved.code,
        error,
      });
    } else {
      logger.warn('request rejected', {
        requestId,
        method: req.method,
        path: req.path,
        status: resolved.status,
        code: resolved.code,
      });
    }

    // The legacy AI contract expects { error: string, message: string }.
    if (req.path.startsWith('/api/ai') && !req.path.startsWith('/api/ai/v1')) {
      res.status(resolved.status).json({ error: resolved.code, message: resolved.message });
      return;
    }

    res.status(resolved.status).json({
      error: {
        code: resolved.code,
        message: resolved.message,
        requestId,
        ...(resolved.details !== undefined ? { details: resolved.details } : {}),
      },
    });
  };
}
