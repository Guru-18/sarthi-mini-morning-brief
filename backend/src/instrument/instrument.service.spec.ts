import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Instrument } from './entities/instrument.entity.ts';
import { InstrumentService } from './instrument.service.ts';

describe('InstrumentService', () => {
  let service: InstrumentService;
  const instruments = { find: vi.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InstrumentService,
        { provide: getRepositoryToken(Instrument), useValue: instruments },
      ],
    }).compile();

    service = module.get<InstrumentService>(InstrumentService);
  });

  it('returns all stocks sorted by symbol', async () => {
    instruments.find.mockResolvedValue([{ symbol: 'ABC' }]);

    expect(await service.findAll()).toEqual([{ symbol: 'ABC' }]);
    expect(instruments.find).toHaveBeenCalledWith({ order: { symbol: 'ASC' } });
  });
});
