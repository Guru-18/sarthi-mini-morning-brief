import { Controller, Get } from '@nestjs/common';
import { InstrumentService } from './instrument.service.ts';

@Controller('instrument')
export class InstrumentController {
  constructor(private readonly instrumentService: InstrumentService) {}

  @Get()
  findAll() {
    return this.instrumentService.findAll();
  }
}
