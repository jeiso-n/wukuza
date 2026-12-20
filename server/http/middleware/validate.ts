import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { validationError } from '../../errors/AppError';

export interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, _res, next) => {
    const issues: { path: string; message: string }[] = [];

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (parsed.success) {
        req.body = parsed.data;
      } else {
        issues.push(
          ...parsed.error.issues.map((issue) => ({
            path: issue.path.join('.') || 'body',
            message: issue.message,
          }))
        );
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (parsed.success) {
        req.query = parsed.data as typeof req.query;
      } else {
        issues.push(
          ...parsed.error.issues.map((issue) => ({
            path: issue.path.join('.') || 'query',
            message: issue.message,
          }))
        );
      }
    }

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (parsed.success) {
        req.params = parsed.data as typeof req.params;
      } else {
        issues.push(
          ...parsed.error.issues.map((issue) => ({
            path: issue.path.join('.') || 'params',
            message: issue.message,
          }))
        );
      }
    }

    if (issues.length > 0) {
      next(validationError('Request validation failed.', issues));
      return;
    }

    next();
  };
}
