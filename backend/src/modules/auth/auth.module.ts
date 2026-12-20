import { Module } from '@nestjs/common';
import { AuthController } from './presentation/auth.controller';
import { Login } from './application/login';
import { CreateUser } from './application/create-user';
import { UserPrismaRepository } from './infrastructure/repositories/user-prisma-repository';
import { PasswordHasherService } from './infrastructure/services/password-hasher.service';
import { JwtTokenService } from './infrastructure/services/jwt-token.service';
import { AuthGuard } from './presentation/guards/auth.guard';
import { RolesGuard } from './presentation/guards/roles.guard';
import { IdentifiersModule, RateLimitGuard } from '../../shared/infrastructure';
import {
  ID_GENERATOR,
  PASSWORD_HASHER,
  TOKEN_SERVICE,
  USER_REPOSITORY,
} from '../../shared/domain/tokens';
import type { IUserRepository } from './domain/repositories/i-user-repository';
import type { IPasswordHasher } from './domain/services/i-password-hasher';
import type { ITokenService } from './domain/services/i-token-service';
import type { IIdGenerator } from '../../shared/domain/services/i-id-generator';

@Module({
  imports: [IdentifiersModule],
  controllers: [AuthController],
  providers: [
    {
      provide: Login,
      useFactory: (
        users: IUserRepository,
        hasher: IPasswordHasher,
        tokens: ITokenService,
      ) => new Login(users, hasher, tokens),
      inject: [USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
    },
    {
      provide: CreateUser,
      useFactory: (
        users: IUserRepository,
        hasher: IPasswordHasher,
        ids: IIdGenerator,
      ) => new CreateUser(users, hasher, ids),
      inject: [USER_REPOSITORY, PASSWORD_HASHER, ID_GENERATOR],
    },
    AuthGuard,
    RolesGuard,
    RateLimitGuard,
    {
      provide: USER_REPOSITORY,
      useClass: UserPrismaRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: PasswordHasherService,
    },
    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenService,
    },
  ],
  exports: [AuthGuard, RolesGuard, TOKEN_SERVICE],
})
export class AuthModule {}
