import type { StatsOutput } from '../../application/stats-output';
import type { StatsResponseDto } from '../dtos/stats-response.dto';

export function toStatsResponse(output: StatsOutput): StatsResponseDto {
  return { ...output, events: { ...output.events } };
}
