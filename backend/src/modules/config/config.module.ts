import { Module } from '@nestjs/common';
import { ConfigController } from './presentation/config.controller';
import { GetConfig } from './application/get-config';
import { UpdateConfig } from './application/update-config';
import { ConfigPrismaRepository } from './infrastructure/repositories/config-prisma-repository';
import { CONFIG_REPOSITORY } from '../../shared/domain/tokens';
import type { IConfigRepository } from './domain/repositories/i-config-repository';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ConfigController],
  providers: [
    {
      provide: GetConfig,
      useFactory: (repo: IConfigRepository) => new GetConfig(repo),
      inject: [CONFIG_REPOSITORY],
    },
    {
      provide: UpdateConfig,
      useFactory: (repo: IConfigRepository) => new UpdateConfig(repo),
      inject: [CONFIG_REPOSITORY],
    },
    {
      provide: CONFIG_REPOSITORY,
      useClass: ConfigPrismaRepository,
    },
  ],
  exports: [GetConfig, UpdateConfig],
})
export class ConfigModule {}
