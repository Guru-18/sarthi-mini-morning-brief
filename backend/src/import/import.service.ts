import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { parse } from 'csv-parse/sync';
import { Repository } from 'typeorm';
import { Instrument } from '../instrument/entities/instrument.entity.ts';
import { DailyPrice } from '../instrument/entities/daily-price.entity.ts';
import type { ImportResult, ImportRow } from '../utils/interfaces.ts';

// Save 1000 rows at a time, because Postgres limits the size of one query
const BATCH_SIZE = 1000;

@Injectable()
export class ImportService {
  constructor(
    @InjectRepository(Instrument)
    private instrumentRepository: Repository<Instrument>,
  ) {}

  async importCsv(file: Buffer): Promise<ImportResult> {
    // 1. Read CSV
    let rows: any[];

    try {
      rows = parse(file, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
        relax_column_count: true,
        on_record: (row: any, { lines }) => ({ ...row, line: lines }), // thsi is for reporting the line number in the CSV file
      });
    } catch {
      throw new BadRequestException('Invalid CSV file');
    }

    if (rows.length === 0) {
      throw new BadRequestException('CSV file has no rows');
    }

    // 2. Validate rows, and write down what happens to each one
    const instruments = new Map<string, any>();
    const prices = new Map<string, any>();
    const results: ImportRow[] = [];
    const waiting = new Map<string, ImportRow>(); // rows we will try to save

    for (const row of rows) {
      const result: ImportRow = {
        line: row.line,
        symbol: row.symbol?.toUpperCase() ?? '',
        date: row.date ?? '',
        status: 'saved',
        reason: '',
      };
      results.push(result);

      const invalidRow = this.validateRow(row);

      if (invalidRow) {
        result.status = 'skipped';
        result.reason = invalidRow;
        continue;
      }

      const { symbol, date } = result;
      const key = `${symbol}_${date}`;

      // 3. Same symbol + date again: the last row wins, the earlier is a duplicate
      const earlier = waiting.get(key);
      if (earlier) {
        earlier.status = 'duplicate';
        earlier.reason = `Repeated on line ${row.line}`;
      }

      waiting.set(key, result);
      instruments.set(symbol, { symbol, name: row.name, sector: row.sector });
      prices.set(key, {
        symbol,
        date,
        open: row.open,
        high: row.high,
        low: row.low,
        close: row.close,
        volume: row.volume,
      });
    }

    // 4. Save without updating existing records
    const savedKeys = await this.saveNewRows(
      Array.from(instruments.values()),
      Array.from(prices.values()),
    );

    for (const [key, result] of waiting) {
      if (!savedKeys.has(key)) {
        result.status = 'duplicate';
        result.reason = 'Already in database';
      }
    }

    // 5. Return import summary
    const count = (status: ImportRow['status']) =>
      results.filter((row) => row.status === status).length;

    return {
      totalRows: results.length,
      savedRows: count('saved'),
      duplicateRows: count('duplicate'),
      skippedRows: count('skipped'),
      rows: results,
    };
  }

  // Saves only new rows. Returns the "symbol_date" keys that were really added
  private async saveNewRows(
    instruments: any[],
    prices: any[],
  ): Promise<Set<string>> {
    const savedKeys = new Set<string>();

    await this.instrumentRepository.manager.transaction(async (db) => {
      // Insert new instruments; ignore existing symbols
      for (let i = 0; i < instruments.length; i += BATCH_SIZE) {
        await db
          .createQueryBuilder()
          .insert()
          .into(Instrument)
          .values(instruments.slice(i, i + BATCH_SIZE))
          .orIgnore()
          .updateEntity(false)
          .execute();
      }

      // Insert new prices; ignore existing symbol/date combinations
      for (let i = 0; i < prices.length; i += BATCH_SIZE) {
        const inserted = await db
          .createQueryBuilder()
          .insert()
          .into(DailyPrice)
          .values(prices.slice(i, i + BATCH_SIZE))
          .orIgnore()
          .updateEntity(false)
          .returning(`symbol, to_char("date", 'YYYY-MM-DD') AS date`)
          .execute();

        for (const row of inserted.raw) {
          savedKeys.add(`${row.symbol}_${row.date}`);
        }
      }
    });

    return savedKeys;
  }

  // Validate each CSV row
  private validateRow(row: any): string | null {
    if (
      !row.symbol ||
      !row.name ||
      !row.sector ||
      !row.date ||
      !row.open ||
      !row.high ||
      !row.low ||
      !row.close ||
      !row.volume
    ) {
      return 'Missing required fields';
    }

    if (row.symbol.trim().length > 50) return 'Invalid symbol';
    if (row.name.trim().length > 100) return 'Name is too long';
    if (row.sector.trim().length > 100) return 'Sector is too long';

    const open = Number(row.open);
    const high = Number(row.high);
    const low = Number(row.low);
    const close = Number(row.close);

    if (
      [open, high, low, close].some(
        (price) => !Number.isFinite(price) || price <= 0,
      )
    ) {
      return 'Invalid price';
    }

    if (high < Math.max(open, low, close)) {
      return 'Invalid high price';
    }

    if (low > Math.min(open, high, close)) {
      return 'Invalid low price';
    }

    if (!/^\d+$/.test(String(row.volume))) {
      return 'Invalid volume';
    }

    if (!this.isValidDate(row.date.trim())) {
      return 'Invalid date';
    }

    return null;
  }

  // Check real calendar date
  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00Z`);

    return !isNaN(date.getTime()) && date.toISOString().startsWith(value);
  }
}
