import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
  Index,
  type Relation,
} from 'typeorm';
import { Instrument } from './instrument.entity.ts';

@Entity('daily_prices')
@Unique('UQ_daily_price_symbol_date', ['symbol', 'date'])
@Index('IDX_daily_prices_symbol_date', ['symbol', 'date'])
export class DailyPrice {
  @PrimaryGeneratedColumn({
    type: 'integer',
    name: 'id',
    primaryKeyConstraintName: 'pk_daily_prices',
  })
  id!: number;

  @Column({ length: 50 })
  symbol!: string;

  @Column({ type: 'date' })
  date!: string;

  @Column({ type: 'numeric', precision: 12, scale: 4 })
  open!: string;

  @Column({ type: 'numeric', precision: 12, scale: 4 })
  high!: string;

  @Column({ type: 'numeric', precision: 12, scale: 4 })
  low!: string;

  @Column({ type: 'numeric', precision: 12, scale: 4 })
  close!: string;

  @Column({ type: 'bigint' })
  volume!: string;

  @ManyToOne(() => Instrument, (instrument) => instrument.prices, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'symbol', referencedColumnName: 'symbol' })
  instrument: Relation<Instrument>;
}
