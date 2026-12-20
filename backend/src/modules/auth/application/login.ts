import { PlainPassword } from '../domain/value-objects';
import type { IUserRepository } from '../domain/repositories/i-user-repository';
import type { IPasswordHasher } from '../domain/services/i-password-hasher';
import type { ITokenService } from '../domain/services/i-token-service';
import { UnauthorizedError } from '../../../shared/domain/errors';
import { toUserResult, UserResult } from './user-result';

export interface LoginInput {
  email: string;
  password: string;
}

export type LoginOutput = LoginResult;

export interface LoginResult {
  accessToken: string;
  user: UserResult;
}

export class Login {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: LoginInput): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const password = PlainPassword.create(input.password).toString();
    const passwordMatches = await this.passwordHasher.compare(
      password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const accessToken = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: toUserResult(user),
    };
  }
}
