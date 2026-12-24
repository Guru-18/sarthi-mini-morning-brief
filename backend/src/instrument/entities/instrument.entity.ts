import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { DailyPrice } from './daily-price.entity.ts';
import { WatchlistItem } from '../../watchlist/entities/watchlist.entity.ts';

@Entity('instruments')
@Unique('UQ_instruments_symbol', ['symbol'])
export class Instrument {
  @PrimaryGeneratedColumn({
    type: 'integer',
    name: 'id',
    primaryKeyConstraintName: 'pk_instruments',
  })
  id!: number;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    unique: true,
  })
  symbol!: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  name!: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  sector!: string;

  @OneToMany(() => DailyPrice, (price) => price.instrument)
  prices!: DailyPrice[];

  @OneToMany(() => WatchlistItem, (watchlistItem) => watchlistItem.instrument)
  watchlistItems!: WatchlistItem[];
}
