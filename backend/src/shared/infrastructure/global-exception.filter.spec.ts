import {
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '../../generated/prisma/client';
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../domain/errors';
import { GlobalExceptionFilter } from './global-exception.filter';

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter;
  let statusMock: jest.Mock;
  let jsonMock: jest.Mock;
  let mockHost: ArgumentsHost;

  beforeEach(async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const module: TestingModule = await Test.createTestingModule({
      providers: [GlobalExceptionFilter],
    }).compile();

    filter = module.get<GlobalExceptionFilter>(GlobalExceptionFilter);

    jsonMock = jest.fn();
    statusMock = jest.fn();
    const mockResponse = { status: statusMock, json: jsonMock };
    statusMock.mockReturnValue(mockResponse);

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue(mockResponse),
        getRequest: jest.fn().mockReturnValue({ requestId: 'test-request-id' }),
      }),
    } as unknown as ArgumentsHost;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    [new NotFoundError('missing'), 404, 'Not Found'],
    [new ConflictError('taken'), 409, 'Conflict'],
    [new UnauthorizedError('nope'), 401, 'Unauthorized'],
  ])('should translate application error %p', (exception, status, error) => {
    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(status);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: status,
      message: exception.message,
      error,
      requestId: 'test-request-id',
    });
  });

  it('should handle HttpException correctly', () => {
    const exception = new HttpException(
      { message: 'Test error', error: 'Bad Request' },
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      message: 'Test error',
      error: 'Bad Request',
      requestId: 'test-request-id',
    });
  });

  it('should handle HttpException with object response', () => {
    const exception = new HttpException(
      { message: 'Custom message', error: 'Custom Error' },
      HttpStatus.UNAUTHORIZED,
    );

    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: HttpStatus.UNAUTHORIZED,
      message: 'Custom message',
      error: 'Custom Error',
      requestId: 'test-request-id',
    });
  });

  it('should handle generic Error', () => {
    const exception = new Error('Generic error message');

    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
      requestId: 'test-request-id',
    });
  });

  it('should map Prisma P2025 errors to Not Found', () => {
    const exception = new Prisma.PrismaClientKnownRequestError(
      'Record not found',
      { code: 'P2025', clientVersion: 'test' },
    );

    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: HttpStatus.NOT_FOUND,
      message: 'Resource not found',
      error: 'Not Found',
      requestId: 'test-request-id',
    });
  });

  it('should handle unknown exception', () => {
    const exception = 'Unknown error';

    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
      requestId: 'test-request-id',
    });
  });
});
