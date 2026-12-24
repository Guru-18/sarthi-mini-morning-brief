import { Test, TestingModule } from '@nestjs/testing';
import { InstrumentController } from './instrument.controller.ts';
import { InstrumentService } from './instrument.service.ts';

describe('InstrumentController', () => {
  let controller: InstrumentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InstrumentController],
      providers: [{ provide: InstrumentService, useValue: {} }],
    }).compile();

    controller = module.get<InstrumentController>(InstrumentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
