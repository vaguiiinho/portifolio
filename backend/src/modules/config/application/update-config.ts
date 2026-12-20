import type { SiteContent } from '../domain/entities/site-content';
import type { IConfigRepository } from '../domain/repositories/i-config-repository';
import { ConfigResult, toConfigResult } from './config-result';
import { Config } from '../domain/entities/config';

export interface UpdateConfigInput {
  siteName?: string;
  description?: string;
  aboutBio?: SiteContent['aboutBio'];
  servicesContent?: SiteContent['servicesContent'];
  testimonialsContent?: SiteContent['testimonialsContent'];
  contactContent?: SiteContent['contactContent'];
}

export type UpdateConfigOutput = ConfigResult;

export class UpdateConfig {
  constructor(private readonly configRepository: IConfigRepository) {}

  async execute(input: UpdateConfigInput): Promise<UpdateConfigOutput> {
    const existingConfig = await this.configRepository.find();

    const updatedConfig = new Config(
      existingConfig.id,
      input.siteName ?? existingConfig.siteName,
      input.description ?? existingConfig.description,
      input.aboutBio ?? existingConfig.aboutBio,
      input.servicesContent ?? existingConfig.servicesContent,
      input.testimonialsContent ?? existingConfig.testimonialsContent,
      new Date(),
      input.contactContent ?? existingConfig.contactContent,
    );

    return toConfigResult(await this.configRepository.update(updatedConfig));
  }
}
