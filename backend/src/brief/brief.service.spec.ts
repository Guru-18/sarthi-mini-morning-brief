import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DailyPrice } from '../instrument/entities/daily-price.entity.ts';
import { WatchlistItem } from '../watchlist/entities/watchlist.entity.ts';
import { BriefService } from './brief.service.ts';

const DATE = '2026-12-17';
const older = Array.from({ length: 20 }, () => ({
  date: '2026-12-16',
  close: '100',
  volume: '1000',
}));

describe('BriefService', () => {
  let service: BriefService;
  let history: { date: string; close: string; volume: string }[];

  const query = {
    where: () => query,
    andWhere: () => query,
    orderBy: () => query,
    take: () => query,
    getMany: async () => history,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BriefService,
        {
          provide: getRepositoryToken(DailyPrice),
          useValue: {
            findOne: async () => ({ date: DATE }),
            createQueryBuilder: () => query,
          },
        },
        {
          provide: getRepositoryToken(WatchlistItem),
          useValue: { find: async () => [{ symbol: 'ABC' }] },
        },
      ],
    }).compile();

    service = module.get<BriefService>(BriefService);
  });

  it('returns facts, flags and a sentence for the latest date', async () => {
    history = [{ date: DATE, close: '106', volume: '2000' }, ...older];
    const brief = await service.getBrief();

    expect(brief.date).toBe(DATE);
    expect(brief.stocks[0]).toMatchObject({
      status: 'OK',
      close: 106,
      dayChange: 6,
      volumeRatio: 2,
      summary:
        'ABC closed at ₹106.00, up 6.00%, on 2.0 times its 20-day average volume.',
    });
    expect(brief.stocks[0].flags.map((flag) => flag.severity)).toEqual([
      'Critical',
      'Caution',
      'Info',
    ]);
  });

  it('flags a move of exactly 2%', async () => {
    history = [
      { date: DATE, close: '10.2', volume: '1000' },
      ...older.map((price) => ({ ...price, close: '10' })),
    ];
    const brief = await service.getBrief();

    expect(brief.stocks[0].flags[0].type).toBe('NOTABLE_MOVE');
  });

  it('says when there is not enough history', async () => {
    history = [{ date: DATE, close: '106', volume: '2000' }];
    const brief = await service.getBrief();

    expect(brief.stocks[0].status).toBe('INSUFFICIENT_HISTORY');
  });

  it('rejects an invalid date', async () => {
    await expect(service.getBrief('2026-02-30')).rejects.toThrow(
      BadRequestException,
    );
  });
});
