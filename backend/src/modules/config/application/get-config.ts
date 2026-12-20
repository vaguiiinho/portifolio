import type { IConfigRepository } from '../domain/repositories/i-config-repository';
import { ConfigResult, toConfigResult } from './config-result';

export type GetConfigOutput = ConfigResult;

export class GetConfig {
  constructor(private readonly configRepository: IConfigRepository) {}

  async execute(): Promise<GetConfigOutput> {
    return toConfigResult(await this.configRepository.find());
  }
}
