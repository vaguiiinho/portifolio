import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MAX_COUNTER_INCREMENT } from '../../domain/value-objects';

export class TrackStatsEventDto {
  @IsString({ message: 'Key must be a string' })
  @MaxLength(120, { message: 'Key must have at most 120 characters' })
  @Matches(/^[a-z0-9:_/-]+$/i, { message: 'Key contains invalid characters' })
  key: string;

  @IsOptional()
  @IsInt({ message: 'Increment must be an integer' })
  @Min(1, { message: 'Increment must be at least 1' })
  @Max(MAX_COUNTER_INCREMENT, {
    message: `Increment must be at most ${MAX_COUNTER_INCREMENT}`,
  })
  increment?: number;
}
