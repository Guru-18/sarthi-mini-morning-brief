import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Instrument } from '../instrument/entities/instrument.entity.ts';
import { DailyPrice } from '../instrument/entities/daily-price.entity.ts';
import { ImportController } from './import.controller.ts';
import { ImportService } from './import.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Instrument, DailyPrice])],
  controllers: [ImportController],
  providers: [ImportService],
})
export class ImportModule {}
