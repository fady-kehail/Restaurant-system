import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { sendError } from '../utils/response';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof ZodError) {
    const messages = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
    return sendError(res, `Validation error: ${messages}`, 400, err.errors);
  }

  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode);
  }

  // Prisma errors
  if (err.message.includes('Unique constraint')) {
    return sendError(res, 'Resource already exists', 409);
  }

  if (err.message.includes('Record to update not found') || err.message.includes('Record to delete not found')) {
    return sendError(res, 'Resource not found', 404);
  }

  console.error('Unhandled error:', err);
  return sendError(res, 'Internal server error', 500);
};

export const notFound = (_req: Request, res: Response): Response => {
  return sendError(res, 'Route not found', 404);
};
