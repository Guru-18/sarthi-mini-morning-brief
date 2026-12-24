import { Module } from '@nestjs/common';
import { AppController } from './app.controller.ts';
import { AppService } from './app.service.ts';
import { ImportModule } from './import/import.module.ts';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InstrumentModule } from './instrument/instrument.module.ts';
import { WatchlistModule } from './watchlist/watchlist.module.ts';
import { BriefModule } from './brief/brief.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.getOrThrow<string>('POSTGRES_URL'),
        autoLoadEntities: true,
        synchronize: true,
        // logging: true,
      }),
    }),
    ImportModule,
    InstrumentModule,
    WatchlistModule,
    BriefModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
