import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdateStatsDto {
  @IsOptional()
  @IsInt({ message: 'Visitors must be an integer' })
  @Min(0, { message: 'Visitors must be at least 0' })
  visitors?: number;
}
