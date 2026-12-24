import { Controller, Get, Query } from '@nestjs/common';
import { BriefService } from './brief.service.ts';

@Controller('brief')
export class BriefController {
  constructor(private briefService: BriefService) {}

  @Get()
  getBrief(@Query('date') date?: string) {
    return this.briefService.getBrief(date);
  }
}
