import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WatchlistItem } from './entities/watchlist.entity.ts';
import { Instrument } from '../instrument/entities/instrument.entity.ts';

@Injectable()
export class WatchlistService {
  constructor(
    @InjectRepository(WatchlistItem)
    private watchlistRepository: Repository<WatchlistItem>,

    @InjectRepository(Instrument)
    private instrumentRepository: Repository<Instrument>,
  ) {}

  // GET /watchlist
  async getWatchlist() {
    return this.watchlistRepository.find({
      relations: { instrument: true },
      order: {
        addedAt: 'DESC',
      },
    });
  }

  // POST /watchlist
  async addToWatchlist(symbol: string) {
    symbol = symbol.toUpperCase().trim();

    // Check whether stock exists
    const instrument = await this.instrumentRepository.findOne({
      where: { symbol },
    });

    if (!instrument) {
      throw new NotFoundException('Stock not found');
    }

    // Check whether already added
    const existing = await this.watchlistRepository.findOne({
      where: { symbol },
    });

    if (existing) {
      throw new ConflictException('Stock already in watchlist');
    }

    // Add to watchlist
    const item = this.watchlistRepository.create({ symbol });

    return this.watchlistRepository.save(item);
  }

  // DELETE /watchlist/:symbol
  async removeFromWatchlist(symbol: string) {
    const result = await this.watchlistRepository.delete({
      symbol: symbol.toUpperCase(),
    });

    if (result.affected === 0) {
      throw new NotFoundException('Stock not found in watchlist');
    }

    return {
      message: `${symbol} removed from watchlist`,
    };
  }
}
