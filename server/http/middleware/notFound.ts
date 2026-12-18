import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { notFound } from '../../errors/AppError';

export function notFoundHandler(): RequestHandler {
  return (req, _res, next) => {
    next(notFound(`Route ${req.method} ${req.path} was not found.`));
  };
}

export type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

export function asyncHandler(fn: AsyncRouteHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
