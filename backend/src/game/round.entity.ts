import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Match } from './match.entity';
import { Player } from '../player/player.entity';

@Entity()
export class Round {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Match)
  match: Match;

  @Column()
  word: string;

  @Column('boolean', { array: true })
  revealedTiles: boolean[];

  @ManyToOne(() => Player, { nullable: true })
  winner: Player | null;

  @Column()
  roundNumber: number;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  endedAt: Date;
}
