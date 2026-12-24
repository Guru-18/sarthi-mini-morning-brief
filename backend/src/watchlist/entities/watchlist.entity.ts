import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Column,
  Unique,
  type Relation,
} from 'typeorm';
import { Instrument } from '../../instrument/entities/instrument.entity.ts';

@Entity('watchlist_items')
@Unique('UQ_watchlist_symbol', ['symbol'])
export class WatchlistItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 20 })
  symbol: string;

  @CreateDateColumn()
  addedAt: Date;

  @ManyToOne(() => Instrument, (instrument) => instrument.watchlistItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'symbol', referencedColumnName: 'symbol' })
  instrument: Relation<Instrument>;
}
