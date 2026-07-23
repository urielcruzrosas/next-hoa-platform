/**
 * Centralized error hierarchy. Route Handlers should catch AppError and map
 * it to the standard { error: { code, message } } envelope (@hoa/types).
 * Never leak stack traces or raw DB errors to the client.
 */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly httpStatus: number,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super('UNAUTHORIZED', message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super('FORBIDDEN', message, 403);
  }
}

export class StepUpRequiredError extends AppError {
  constructor(message = 'This action requires re-authentication') {
    super('STEP_UP_REQUIRED', message, 401);
  }
}

export class TenantMismatchError extends AppError {
  constructor(message = 'Resource does not belong to the current tenant') {
    super('TENANT_MISMATCH', message, 403);
  }
}

export class RateLimitedError extends AppError {
  constructor(message = 'Too many requests') {
    super('RATE_LIMITED', message, 429);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Invalid input', details?: Record<string, unknown>) {
    super('VALIDATION_ERROR', message, 400, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super('NOT_FOUND', message, 404);
  }
}

export function toErrorResponse(err: unknown, requestId?: string) {
  if (err instanceof AppError) {
    return {
      status: err.httpStatus,
      body: {
        error: {
          code: err.code,
          message: err.message,
          requestId,
          ...(err.details ? { details: err.details } : {}),
        },
      },
    };
  }
  // Unknown error: never leak details (Zero Trust: least information disclosure)
  return {
    status: 500,
    body: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong', requestId } },
  };
}
