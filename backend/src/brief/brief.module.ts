import { Module } from '@nestjs/common';
import { BriefService } from './brief.service.js';
import { BriefController } from './brief.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyPrice } from '../instrument/entities/daily-price.entity.ts';
import { WatchlistItem } from '../watchlist/entities/watchlist.entity.ts';

@Module({
  imports: [TypeOrmModule.forFeature([DailyPrice, WatchlistItem])],
  controllers: [BriefController],
  providers: [BriefService],
})
export class BriefModule {}
