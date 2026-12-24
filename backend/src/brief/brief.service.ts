import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DailyPrice } from '../instrument/entities/daily-price.entity.ts';
import { WatchlistItem } from '../watchlist/entities/watchlist.entity.ts';

@Injectable()
export class BriefService {
  constructor(
    @InjectRepository(DailyPrice)
    private priceRepository: Repository<DailyPrice>,

    @InjectRepository(WatchlistItem)
    private watchlistRepository: Repository<WatchlistItem>,
  ) {}

  async getBrief(date?: string) {
    // 1. Get requested date or latest available date
    if (date && !this.isValidDate(date)) {
      throw new BadRequestException('Invalid date. Use YYYY-MM-DD');
    }

    if (!date) {
      const latest = await this.priceRepository.findOne({
        where: {},
        order: { date: 'DESC' },
      });

      if (!latest) {
        throw new NotFoundException('No price data available');
      }

      date = latest.date;
    }

    // 2. Get user's watchlist
    const watchlist = await this.watchlistRepository.find();

    // 3. Calculate brief for every watched stock
    const results = await Promise.all(
      watchlist.map((item) => this.calculateStock(item.symbol, date)),
    );

    // 4. Sort by flag severity, then absolute day change
    const priority: any = {
      Critical: 3,
      Caution: 2,
      Info: 1,
    };

    results.sort((a, b) => {
      const aPriority = Math.max(
        0,
        ...a.flags.map((flag) => priority[flag.severity]),
      );

      const bPriority = Math.max(
        0,
        ...b.flags.map((flag) => priority[flag.severity]),
      );

      return (
        bPriority - aPriority ||
        Math.abs(b.dayChange ?? 0) - Math.abs(a.dayChange ?? 0)
      );
    });

    return {
      date,
      stocks: results,
    };
  }

  private async calculateStock(symbol: string, date: string) {
    // Get the latest 21 trading records up to the requested date
    const history = await this.priceRepository
      .createQueryBuilder('price')
      .where('price.symbol = :symbol', { symbol })
      .andWhere('price.date <= :date', { date })
      .orderBy('price.date', 'DESC')
      .take(21)
      .getMany();

    // No price for this stock on the requested date
    if (!history.length || history[0].date !== date) {
      return {
        symbol,
        status: 'NO_DATA',
        message: 'No price data for this date',
        flags: [],
      };
    }

    const today = history[0];

    // Need 20 previous trading days
    if (history.length < 21) {
      return {
        symbol,
        status: 'INSUFFICIENT_HISTORY',
        close: Number(today.close),
        message: 'Not enough history',
        flags: [],
      };
    }

    // 4. Calculate day change
    const previousClose = Number(history[1].close);
    const close = Number(today.close);

    // Remove tiny decimal errors, so an exact 2% is not seen as 1.9999999%
    const dayChange = Number(
      (((close - previousClose) / previousClose) * 100).toFixed(6),
    );

    // 5. Calculate previous 20-day average volume
    const previous20DaysData = history.slice(1, 21);

    const averageVolume =
      previous20DaysData.reduce(
        (total, price) => total + Number(price.volume),
        0,
      ) / 20;

    const volumeRatio = Number(today.volume) / averageVolume;

    // 6. Calculate previous 20-day high and low
    const previousHigh = Math.max(
      ...previous20DaysData.map((price) => Number(price.close)),
    );

    const previousLow = Math.min(
      ...previous20DaysData.map((price) => Number(price.close)),
    );

    // 7. Generate flags
    const flags: {
      type: string; // Flag type identifier
      severity: string; // Severity level: "Critical", "Caution", or "Info"
      message: string; // message for the flag
    }[] = [];

    if (Math.abs(dayChange) >= 5) {
      flags.push({
        type: 'LARGE_MOVE',
        severity: 'Critical',
        message: `Stock moved ${dayChange.toFixed(2)}%`,
      });
    } else if (Math.abs(dayChange) >= 2) {
      flags.push({
        type: 'NOTABLE_MOVE',
        severity: 'Caution',
        message: `Stock moved ${dayChange.toFixed(2)}%`,
      });
    }

    if (volumeRatio >= 2) {
      flags.push({
        type: 'VOLUME_SPIKE',
        severity: 'Caution',
        message: `Trading volume is ${volumeRatio.toFixed(2)}x average`,
      });
    }

    if (close > previousHigh) {
      flags.push({
        type: 'NEW_20_DAY_HIGH',
        severity: 'Info',
        message: 'Stock reached a new 20-day high',
      });
    }

    if (close < previousLow) {
      flags.push({
        type: 'NEW_20_DAY_LOW',
        severity: 'Info',
        message: 'Stock reached a new 20-day low',
      });
    }

    // 8. Build the sentence from the facts
    const price = close.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const direction = dayChange >= 0 ? 'up' : 'down';
    const change = Math.abs(dayChange).toFixed(2);
    const volume = volumeRatio.toFixed(1);

    const summary = `${symbol} closed at ₹${price}, ${direction} ${change}%, on ${volume} times its 20-day average volume.`;

    // 9. Return stock brief
    return {
      symbol,
      status: 'OK',
      close,
      dayChange: Number(dayChange.toFixed(2)),
      volumeRatio: Number(volumeRatio.toFixed(2)),
      previous20DayHigh: previousHigh,
      previous20DayLow: previousLow,
      flags,
      summary,
    };
  }

  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00Z`);

    return !isNaN(date.getTime()) && date.toISOString().startsWith(value);
  }
}
