import { Test, TestingModule } from '@nestjs/testing';
import { BriefController } from './brief.controller.ts';
import { BriefService } from './brief.service.ts';

describe('BriefController', () => {
  it('passes the date to the service', async () => {
    const service = { getBrief: vi.fn() };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BriefController],
      providers: [{ provide: BriefService, useValue: service }],
    }).compile();

    module.get<BriefController>(BriefController).getBrief('2026-12-17');
    expect(service.getBrief).toHaveBeenCalledWith('2026-12-17');
  });
});
