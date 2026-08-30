import { EnvironmentService } from './environment.service';

describe('EnvironmentService', () => {
  const originalEnvironment = process.env;

  beforeEach(() => {
    process.env = { ...originalEnvironment };
  });

  afterAll(() => {
    process.env = originalEnvironment;
  });

  it('allows an insecure cookie for a local HTTP production origin', () => {
    process.env.NODE_ENV = 'production';
    process.env.CORS_ORIGIN = 'http://localhost';
    process.env.AUTH_COOKIE_SECURE = 'false';

    expect(new EnvironmentService().authCookieSecure).toBe(false);
  });

  it('requires a secure cookie for a non-local production origin', () => {
    process.env.NODE_ENV = 'production';
    process.env.CORS_ORIGIN = 'https://portfolio.example.com';
    process.env.AUTH_COOKIE_SECURE = 'false';

    expect(() => new EnvironmentService().authCookieSecure).toThrow(
      'AUTH_COOKIE_SECURE must be true in production',
    );
  });
});
