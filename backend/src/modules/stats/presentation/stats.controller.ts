import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { GetStats } from '../application/get-stats';
import { UpdateStats } from '../application/update-stats';
import { TrackStatsEvent } from '../application/track-stats-event';
import { RegisterVisit } from '../application/register-visit';
import { UpdateStatsDto, TrackStatsEventDto, StatsResponseDto } from './dtos';
import { AuthGuard } from '../../auth/presentation/guards/auth.guard';
import { RolesGuard } from '../../auth/presentation/guards/roles.guard';
import { Roles } from '../../auth/presentation/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/entities/user';
import { RateLimit, RateLimitGuard } from '../../../shared/infrastructure';
import { toStatsResponse } from './mappers/stats-response.mapper';

@Controller('stats')
export class StatsController {
  constructor(
    private readonly getStats: GetStats,
    private readonly updateStats: UpdateStats,
    private readonly trackStatsEvent: TrackStatsEvent,
    private readonly registerVisit: RegisterVisit,
  ) {}

  @Get()
  async get(): Promise<StatsResponseDto> {
    return toStatsResponse(await this.getStats.execute());
  }

  @Put()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.administrador)
  async update(@Body() dto: UpdateStatsDto): Promise<StatsResponseDto> {
    return toStatsResponse(await this.updateStats.execute(dto));
  }

  @Post('events')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RateLimitGuard)
  @RateLimit(120, 60_000)
  async trackEvent(@Body() dto: TrackStatsEventDto): Promise<void> {
    await this.trackStatsEvent.execute(dto);
  }

  @Post('visits')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RateLimitGuard)
  @RateLimit(10, 60_000)
  async visit(): Promise<void> {
    await this.registerVisit.execute();
  }
}
