import { PartialType } from '@nestjs/mapped-types';
import { CreateWatchlistDto } from './create-watchlist.dto.ts';

export class UpdateWatchlistDto extends PartialType(CreateWatchlistDto) {}
