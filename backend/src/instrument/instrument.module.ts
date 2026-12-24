import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyPrice } from './entities/daily-price.entity.ts';
import { Instrument } from './entities/instrument.entity.ts';
import { InstrumentController } from './instrument.controller.ts';
import { InstrumentService } from './instrument.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Instrument, DailyPrice])],
  controllers: [InstrumentController],
  providers: [InstrumentService],
})
export class InstrumentModule {}
