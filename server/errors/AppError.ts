export interface AppErrorOptions {
  details?: unknown;
  cause?: unknown;
}

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;
  readonly isOperational = true;

  constructor(statusCode: number, code: string, message: string, options: AppErrorOptions = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = options.details;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export const badRequest = (message: string, details?: unknown): AppError =>
  new AppError(400, 'BAD_REQUEST', message, { details });

export const unauthorized = (message = 'Authentication is required.'): AppError =>
  new AppError(401, 'UNAUTHENTICATED', message);

export const invalidCredentials = (): AppError =>
  new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');

export const forbidden = (message = 'You do not have permission to perform this action.'): AppError =>
  new AppError(403, 'FORBIDDEN', message);

export const notFound = (message: string): AppError => new AppError(404, 'NOT_FOUND', message);

export const conflict = (message: string, details?: unknown): AppError =>
  new AppError(409, 'CONFLICT', message, { details });

export const validationError = (message: string, details?: unknown): AppError =>
  new AppError(422, 'VALIDATION_ERROR', message, { details });

export const serviceUnavailable = (message: string, details?: unknown): AppError =>
  new AppError(503, 'SERVICE_UNAVAILABLE', message, { details });
