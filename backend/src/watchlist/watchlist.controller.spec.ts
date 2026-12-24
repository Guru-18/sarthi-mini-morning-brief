import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { WatchlistController } from './watchlist.controller.ts';
import { WatchlistService } from './watchlist.service.ts';

describe('WatchlistController', () => {
  let controller: WatchlistController;
  const service = { addToWatchlist: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WatchlistController],
      providers: [{ provide: WatchlistService, useValue: service }],
    }).compile();

    controller = module.get<WatchlistController>(WatchlistController);
  });

  it('adds a symbol', () => {
    controller.addToWatchlist({ symbol: 'ABC' });
    expect(service.addToWatchlist).toHaveBeenCalledWith('ABC');
  });

  it('rejects an empty symbol', () => {
    expect(() => controller.addToWatchlist({ symbol: ' ' })).toThrow(
      BadRequestException,
    );
  });
});
