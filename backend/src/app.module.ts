import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { GameModule } from './game/game.module';
import { Player } from './player/player.entity';
import { Match } from './game/match.entity';
import { Round } from './game/round.entity';
import { Guess } from './game/guess.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'hiddenword',
      entities: [Player, Match, Round, Guess],
      synchronize: true, // auto-creates tables in dev
    }),
    GameModule,
  ],
})
export class AppModule {}
