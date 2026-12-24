import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Instrument } from '../instrument/entities/instrument.entity.ts';
import { WatchlistItem } from './entities/watchlist.entity.ts';
import { WatchlistService } from './watchlist.service.ts';

describe('WatchlistService', () => {
  let service: WatchlistService;
  const watchlist = {
    findOne: vi.fn(),
    create: vi.fn((item) => item),
    save: vi.fn((item) => item),
    delete: vi.fn(),
  };
  const instruments = { findOne: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WatchlistService,
        { provide: getRepositoryToken(WatchlistItem), useValue: watchlist },
        { provide: getRepositoryToken(Instrument), useValue: instruments },
      ],
    }).compile();

    service = module.get<WatchlistService>(WatchlistService);
  });

  it('adds a known stock', async () => {
    instruments.findOne.mockResolvedValue({ symbol: 'ABC' });
    watchlist.findOne.mockResolvedValue(null);

    expect(await service.addToWatchlist(' abc ')).toEqual({ symbol: 'ABC' });
  });

  it('rejects an unknown stock', async () => {
    instruments.findOne.mockResolvedValue(null);

    await expect(service.addToWatchlist('X')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects a stock that is already added', async () => {
    instruments.findOne.mockResolvedValue({ symbol: 'ABC' });
    watchlist.findOne.mockResolvedValue({ symbol: 'ABC' });

    await expect(service.addToWatchlist('ABC')).rejects.toThrow(
      ConflictException,
    );
  });

  it('rejects removing a stock that is not in the watchlist', async () => {
    watchlist.delete.mockResolvedValue({ affected: 0 });

    await expect(service.removeFromWatchlist('ABC')).rejects.toThrow(
      NotFoundException,
    );
  });
});
