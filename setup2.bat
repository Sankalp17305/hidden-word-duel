@echo off
echo Creating all source code files...

:: ============ BACKEND SOURCE FILES ============

:: main.ts
(
echo import 'reflect-metadata';
echo import { NestFactory } from '@nestjs/core';
echo import { AppModule } from './app.module';
echo.
echo async function bootstrap^(^) {
echo   const app = await NestFactory.create^(AppModule^);
echo   app.enableCors^({ origin: '*' }^);
echo   await app.listen^(3001^);
echo   console.log^('Backend running on http://localhost:3001'^);
echo }
echo bootstrap^(^);
) > backend\src\main.ts

:: app.module.ts
(
echo import { Module } from '@nestjs/common';
echo import { TypeOrmModule } from '@nestjs/typeorm';
echo import { ConfigModule } from '@nestjs/config';
echo import { GameModule } from './game/game.module';
echo import { Player } from './player/player.entity';
echo import { Match } from './game/match.entity';
echo import { Round } from './game/round.entity';
echo import { Guess } from './game/guess.entity';
echo.
echo @Module^({
echo   imports: [
echo     ConfigModule.forRoot^({ isGlobal: true }^),
echo     TypeOrmModule.forRoot^({
echo       type: 'postgres',
echo       host: process.env.DB_HOST ^|^| 'localhost',
echo       port: parseInt^(process.env.DB_PORT ^|^| '5432'^),
echo       username: process.env.DB_USER ^|^| 'postgres',
echo       password: process.env.DB_PASS ^|^| 'postgres',
echo       database: process.env.DB_NAME ^|^| 'hiddenword',
echo       entities: [Player, Match, Round, Guess],
echo       synchronize: true,
echo     }^),
echo     GameModule,
echo   ],
echo }^)
echo export class AppModule {}
) > backend\src\app.module.ts

:: player.entity.ts
(
echo import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
echo.
echo @Entity^(^)
echo export class Player {
echo   @PrimaryGeneratedColumn^('uuid'^)
echo   id: string;
echo.
echo   @Column^({ unique: true }^)
echo   username: string;
echo.
echo   @Column^({ default: 0 }^)
echo   totalWins: number;
echo.
echo   @CreateDateColumn^(^)
echo   createdAt: Date;
echo }
) > backend\src\player\player.entity.ts

:: match.entity.ts
(
echo import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
echo import { Player } from '../player/player.entity';
echo.
echo @Entity^(^)
echo export class Match {
echo   @PrimaryGeneratedColumn^('uuid'^)
echo   id: string;
echo.
echo   @ManyToOne^(^(^) =^> Player^)
echo   player1: Player;
echo.
echo   @ManyToOne^(^(^) =^> Player^)
echo   player2: Player;
echo.
echo   @Column^({ default: 0 }^)
echo   score1: number;
echo.
echo   @Column^({ default: 0 }^)
echo   score2: number;
echo.
echo   @Column^({ default: 'ongoing' }^)
echo   status: string;
echo.
echo   @CreateDateColumn^(^)
echo   createdAt: Date;
echo.
echo   @UpdateDateColumn^(^)
echo   updatedAt: Date;
echo }
) > backend\src\game\match.entity.ts

:: round.entity.ts
(
echo import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
echo import { Match } from './match.entity';
echo import { Player } from '../player/player.entity';
echo.
echo @Entity^(^)
echo export class Round {
echo   @PrimaryGeneratedColumn^('uuid'^)
echo   id: string;
echo.
echo   @ManyToOne^(^(^) =^> Match^)
echo   match: Match;
echo.
echo   @Column^(^)
echo   word: string;
echo.
echo   @Column^('boolean', { array: true }^)
echo   revealedTiles: boolean[];
echo.
echo   @ManyToOne^(^(^) =^> Player, { nullable: true }^)
echo   winner: Player ^| null;
echo.
echo   @Column^(^)
echo   roundNumber: number;
echo.
echo   @CreateDateColumn^(^)
echo   createdAt: Date;
echo.
echo   @Column^({ nullable: true }^)
echo   endedAt: Date;
echo }
) > backend\src\game\round.entity.ts

:: guess.entity.ts
(
echo import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
echo import { Round } from './round.entity';
echo import { Player } from '../player/player.entity';
echo.
echo @Entity^(^)
echo export class Guess {
echo   @PrimaryGeneratedColumn^('uuid'^)
echo   id: string;
echo.
echo   @ManyToOne^(^(^) =^> Round^)
echo   round: Round;
echo.
echo   @ManyToOne^(^(^) =^> Player^)
echo   player: Player;
echo.
echo   @Column^(^)
echo   guess: string;
echo.
echo   @Column^(^)
echo   isCorrect: boolean;
echo.
echo   @CreateDateColumn^(^)
echo   timestamp: Date;
echo }
) > backend\src\game\guess.entity.ts

:: game.module.ts
(
echo import { Module } from '@nestjs/common';
echo import { TypeOrmModule } from '@nestjs/typeorm';
echo import { GameGateway } from './game.gateway';
echo import { GameService } from './game.service';
echo import { Match } from './match.entity';
echo import { Round } from './round.entity';
echo import { Guess } from './guess.entity';
echo import { Player } from '../player/player.entity';
echo.
echo @Module^({
echo   imports: [TypeOrmModule.forFeature^([Match, Round, Guess, Player]^)],
echo   providers: [GameGateway, GameService],
echo }^)
echo export class GameModule {}
) > backend\src\game\game.module.ts

echo Source files part 1 done...
echo Now creating game.service.ts and game.gateway.ts...
