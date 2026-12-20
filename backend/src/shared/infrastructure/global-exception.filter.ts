import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '../../generated/prisma/client';
import {
  ApplicationError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../domain/errors';
import type { RequestWithId } from './request-id.middleware';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();
    let status = 500;
    let message = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as {
          message?: string | string[];
          error?: string;
        };
        message = (responseObj.message || message) as string;
        error = responseObj.error || error;
      }
    } else if (exception instanceof ApplicationError) {
      ({ status, error } = this.describeApplicationError(exception));
      message = exception.message;
    } else if (this.isPrismaRecordNotFoundError(exception)) {
      status = 404;
      message = 'Resource not found';
      error = 'Not Found';
    } else {
      this.logger.error(
        JSON.stringify({
          requestId: request.requestId,
          error:
            exception instanceof Error ? exception.message : String(exception),
        }),
      );
    }

    response.status(status).json({
      statusCode: status,
      message,
      error,
      requestId: request.requestId,
    });
  }

  private describeApplicationError(exception: ApplicationError): {
    status: number;
    error: string;
  } {
    if (exception instanceof NotFoundError) {
      return { status: 404, error: 'Not Found' };
    }
    if (exception instanceof ConflictError) {
      return { status: 409, error: 'Conflict' };
    }
    if (exception instanceof UnauthorizedError) {
      return { status: 401, error: 'Unauthorized' };
    }
    return { status: 400, error: 'Bad Request' };
  }

  private isPrismaRecordNotFoundError(exception: unknown): boolean {
    return (
      exception instanceof Prisma.PrismaClientKnownRequestError &&
      exception.code === 'P2025'
    );
  }
}
