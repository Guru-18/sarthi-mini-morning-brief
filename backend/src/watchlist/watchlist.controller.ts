import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { WatchlistService } from './watchlist.service.ts';
import { CreateWatchlistDto } from './dto/create-watchlist.dto.ts';

@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Get()
  getWatchlist() {
    return this.watchlistService.getWatchlist();
  }

  @Post()
  addToWatchlist(@Body() body: CreateWatchlistDto) {
    if (typeof body?.symbol !== 'string' || !body.symbol.trim()) {
      throw new BadRequestException('Symbol is required');
    }

    return this.watchlistService.addToWatchlist(body.symbol);
  }

  @Delete(':symbol')
  removeFromWatchlist(@Param('symbol') symbol: string) {
    return this.watchlistService.removeFromWatchlist(symbol);
  }
}
