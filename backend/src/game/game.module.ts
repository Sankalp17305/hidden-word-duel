import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameGateway } from './game.gateway';
import { GameService } from './game.service';
import { Match } from './match.entity';
import { Round } from './round.entity';
import { Guess } from './guess.entity';
import { Player } from '../player/player.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Match, Round, Guess, Player])],
  providers: [GameGateway, GameService],
})
export class GameModule {}
