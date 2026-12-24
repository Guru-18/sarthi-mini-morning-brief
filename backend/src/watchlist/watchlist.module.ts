import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WatchlistService } from './watchlist.service.ts';
import { WatchlistController } from './watchlist.controller.ts';
import { WatchlistItem } from './entities/watchlist.entity.ts';
import { Instrument } from '../instrument/entities/instrument.entity.ts';

@Module({
  imports: [TypeOrmModule.forFeature([WatchlistItem, Instrument])],
  controllers: [WatchlistController],
  providers: [WatchlistService],
})
export class WatchlistModule {}
