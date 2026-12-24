import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DailyPrice } from '../instrument/entities/daily-price.entity.ts';
import { Instrument } from '../instrument/entities/instrument.entity.ts';
import { ImportService } from './import.service.ts';

const HEADER = 'date,symbol,name,sector,open,high,low,close,volume';
const VALID = '2026-10-09,ABC,Abc Ltd,IT,10,12,9,11,100';
const csv = (...lines: string[]) => Buffer.from([HEADER, ...lines].join('\n'));

describe('ImportService', () => {
  let service: ImportService;
  let inserted: { entity: unknown; values: any[] }[];
  let existingDates: string[];

  // Stands in for the insert query: returns only rows that are not there yet
  const createQueryBuilder = () => {
    let entity: unknown;
    let values: any[] = [];
    const builder = {
      insert: () => builder,
      into: (target: unknown) => ((entity = target), builder),
      values: (rows: any[]) => ((values = rows), builder),
      orIgnore: () => builder,
      updateEntity: () => builder,
      returning: () => builder,
      execute: async () => {
        inserted.push({ entity, values });
        return { raw: values.filter((r) => !existingDates.includes(r.date)) };
      },
    };
    return builder;
  };
  const manager = {
    transaction: (run: (db: unknown) => unknown) => run({ createQueryBuilder }),
  };

  beforeEach(async () => {
    inserted = [];
    existingDates = [];
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImportService,
        { provide: getRepositoryToken(Instrument), useValue: { manager } },
      ],
    }).compile();

    service = module.get<ImportService>(ImportService);
  });

  it('saves the instrument before its price', async () => {
    const result = await service.importCsv(csv(VALID));

    expect(result).toEqual({
      totalRows: 1,
      savedRows: 1,
      duplicateRows: 0,
      skippedRows: 0,
      rows: [
        {
          line: 2,
          symbol: 'ABC',
          date: '2026-10-09',
          status: 'saved',
          reason: '',
        },
      ],
    });
    expect(inserted.map((i) => i.entity)).toEqual([Instrument, DailyPrice]);
  });

  it.each([
    ['2026-10-09,,Abc Ltd,IT,10,12,9,11,100', 'Missing required fields'],
    ['2026-10-09,ABC,Abc Ltd,IT,10,12,9,11', 'Missing required fields'],
    ['2026-10-09,ABC,Abc Ltd,IT,abc,12,9,11,100', 'Invalid price'],
    ['2026-10-09,ABC,Abc Ltd,IT,10,10.5,9,11,100', 'Invalid high price'],
    ['2026-10-09,ABC,Abc Ltd,IT,10,12,10.5,11,100', 'Invalid low price'],
    ['2026-10-09,ABC,Abc Ltd,IT,10,12,9,11,-5', 'Invalid volume'],
    ['2026-02-30,ABC,Abc Ltd,IT,10,12,9,11,100', 'Invalid date'],
  ])('skips %s', async (line, reason) => {
    // The blank line checks that reported line numbers match the file
    const result = await service.importCsv(csv(VALID, '', line));

    expect(result).toMatchObject({ savedRows: 1, skippedRows: 1 });
    expect(result.rows[1]).toMatchObject({ line: 4, status: 'skipped', reason });
  });

  it('marks the earlier row as duplicate and saves the last one', async () => {
    const result = await service.importCsv(
      csv(VALID, '2026-10-09,abc,Abc Ltd,IT,10,12,9,10.5,100'),
    );

    expect(result).toMatchObject({ savedRows: 1, duplicateRows: 1 });
    expect(result.rows).toMatchObject([
      { line: 2, status: 'duplicate', reason: 'Repeated on line 3' },
      { line: 3, status: 'saved' },
    ]);
    expect(inserted[1].values).toMatchObject([{ close: '10.5' }]);
  });

  it('marks rows that are already in the database', async () => {
    existingDates = ['2026-10-09'];
    const result = await service.importCsv(csv(VALID));

    expect(result).toMatchObject({ savedRows: 0, duplicateRows: 1 });
    expect(result.rows[0].reason).toBe('Already in database');
  });

  it('reports the rows even when all of them are bad', async () => {
    const result = await service.importCsv(csv('bad'));

    expect(result).toMatchObject({ savedRows: 0, skippedRows: 1 });
    expect(inserted).toEqual([]);
  });

  it('rejects a file without rows', async () => {
    await expect(service.importCsv(csv())).rejects.toThrow(BadRequestException);
  });
});
