@echo off
echo Creating game service, gateway and frontend...

:: game.service.ts - core game logic
(
echo import { Injectable } from '@nestjs/common';
echo import { InjectRepository } from '@nestjs/typeorm';
echo import { Repository } from 'typeorm';
echo import { Match } from './match.entity';
echo import { Round } from './round.entity';
echo import { Guess } from './guess.entity';
echo import { Player } from '../player/player.entity';
echo.
echo const WORDS = ['apple','brave','chess','dance','eagle','flame','grape','happy','jumpy','lemon','mango','night','ocean','piano','river','storm','tiger','water','blaze','crisp','dwarf','elite','fancy','ghost','haste','karma','lunar','magic','nerve','olive','panic','quest','rebel','snack','truce','venom','witch','bread','crane','dream','frost','greet','shelf','chair','plant','clock','brush','train','smile','light','cloud'];
echo.
echo interface MatchState {
echo   matchId: string; word: string; revealedTiles: boolean[];
echo   roundId: string; roundNumber: number; score1: number; score2: number;
echo   player1Id: string; player2Id: string; socket1Id: string; socket2Id: string;
echo   tickActive: boolean; guessesThisTick: Map^<string, string^>;
echo   tickInterval: NodeJS.Timeout ^| null;
echo }
echo.
echo @Injectable^(^)
echo export class GameService {
echo   private matches = new Map^<string, MatchState^>^(^);
echo   private socketToMatch = new Map^<string, string^>^(^);
echo   private waitingPlayer: { socketId: string; username: string } ^| null = null;
echo   private emitFn: ^(matchId: string, event: string, data: any^) =^> void;
echo.
echo   constructor^(
echo     @InjectRepository^(Match^) private matchRepo: Repository^<Match^>,
echo     @InjectRepository^(Round^) private roundRepo: Repository^<Round^>,
echo     @InjectRepository^(Guess^) private guessRepo: Repository^<Guess^>,
echo     @InjectRepository^(Player^) private playerRepo: Repository^<Player^>,
echo   ^) {}
echo.
echo   setEmitFn^(fn: ^(matchId: string, event: string, data: any^) =^> void^) {
echo     this.emitFn = fn;
echo   }
echo.
echo   async getOrCreatePlayer^(username: string^): Promise^<Player^> {
echo     let player = await this.playerRepo.findOne^({ where: { username } }^);
echo     if ^(!player^) { player = this.playerRepo.create^({ username }^); await this.playerRepo.save^(player^); }
echo     return player;
echo   }
echo.
echo   async tryMatch^(socketId: string, username: string^) {
echo     if ^(this.waitingPlayer ^&^& this.waitingPlayer.socketId !== socketId^) {
echo       const opponent = this.waitingPlayer;
echo       this.waitingPlayer = null;
echo       const p1 = await this.getOrCreatePlayer^(opponent.username^);
echo       const p2 = await this.getOrCreatePlayer^(username^);
echo       const match = this.matchRepo.create^({ player1: p1, player2: p2 }^);
echo       await this.matchRepo.save^(match^);
echo       const word = WORDS[Math.floor^(Math.random^(^) * WORDS.length^)];
echo       const revealedTiles = new Array^(word.length^).fill^(false^);
echo       const round = this.roundRepo.create^({ match, word, revealedTiles, roundNumber: 1, winner: null }^);
echo       await this.roundRepo.save^(round^);
echo       const state: MatchState = {
echo         matchId: match.id, word, revealedTiles, roundId: round.id, roundNumber: 1,
echo         score1: 0, score2: 0, player1Id: p1.id, player2Id: p2.id,
echo         socket1Id: opponent.socketId, socket2Id: socketId,
echo         tickActive: false, guessesThisTick: new Map^(^), tickInterval: null,
echo       };
echo       this.matches.set^(match.id, state^);
echo       this.socketToMatch.set^(opponent.socketId, match.id^);
echo       this.socketToMatch.set^(socketId, match.id^);
echo       this.startTick^(match.id^);
echo       return { matched: true, matchId: match.id, state };
echo     } else {
echo       this.waitingPlayer = { socketId, username };
echo       return { matched: false };
echo     }
echo   }
echo.
echo   getMatchIdForSocket^(socketId: string^) { return this.socketToMatch.get^(socketId^) ^|^| null; }
echo   getState^(matchId: string^) { return this.matches.get^(matchId^) ^|^| null; }
echo.
echo   startTick^(matchId: string^) {
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return;
echo     state.tickActive = true;
echo     state.guessesThisTick = new Map^(^);
echo     this.emitFn^(matchId, 'tickStart', {
echo       roundId: state.roundId, revealedTiles: state.revealedTiles,
echo       word: state.word.split^('''^).map^(^(l, i^) =^> state.revealedTiles[i] ? l : null^), timeLeft: 5,
echo     }^);
echo     state.tickInterval = setTimeout^(^(^) =^> this.processTick^(matchId^), 5000^);
echo   }
echo.
echo   async processTick^(matchId: string^) {
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return;
echo     state.tickActive = false;
echo     const correctGuessers: string[] = [];
echo     for ^(const [socketId, guessText] of state.guessesThisTick.entries^(^)^) {
echo       if ^(guessText.toLowerCase^(^) === state.word.toLowerCase^(^)^) correctGuessers.push^(socketId^);
echo       const playerId = socketId === state.socket1Id ? state.player1Id : state.player2Id;
echo       this.guessRepo.save^(this.guessRepo.create^({ round: { id: state.roundId } as any, player: { id: playerId } as any, guess: guessText, isCorrect: guessText.toLowerCase^(^) === state.word.toLowerCase^(^) }^)^).catch^(^(^) =^> {}^);
echo     }
echo     if ^(correctGuessers.length ^> 0^) {
echo       let winnerId: string ^| null = null;
echo       if ^(correctGuessers.length ^< 2^) { winnerId = correctGuessers[0]; if ^(winnerId === state.socket1Id^) state.score1++; else state.score2++; }
echo       await this.endRound^(matchId, winnerId, correctGuessers.length ^>= 2 ? 'draw' : 'correct'^);
echo     } else {
echo       const hidden = state.revealedTiles.map^(^(v, i^) =^> ^(!v ? i : -1^)^).filter^(^(i^) =^> i ^>= 0^);
echo       if ^(hidden.length === 0^) { await this.endRound^(matchId, null, 'allRevealed'^); return; }
echo       const idx = hidden[Math.floor^(Math.random^(^) * hidden.length^)];
echo       state.revealedTiles[idx] = true;
echo       this.emitFn^(matchId, 'revealTile', { index: idx, letter: state.word[idx], revealedTiles: state.revealedTiles }^);
echo       if ^(state.revealedTiles.every^(^(v^) =^> v^)^) await this.endRound^(matchId, null, 'allRevealed'^);
echo       else this.startTick^(matchId^);
echo     }
echo   }
echo.
echo   async endRound^(matchId: string, winnerSocketId: string ^| null, reason: string^) {
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return;
echo     if ^(state.tickInterval^) clearTimeout^(state.tickInterval^);
echo     const winnerPlayerId = winnerSocketId === state.socket1Id ? state.player1Id : winnerSocketId === state.socket2Id ? state.player2Id : null;
echo     await this.roundRepo.update^(state.roundId, { winner: winnerPlayerId ? { id: winnerPlayerId } as any : null, endedAt: new Date^(^), revealedTiles: state.revealedTiles }^).catch^(^(^) =^> {}^);
echo     this.emitFn^(matchId, 'roundEnd', { winner: winnerSocketId, revealedWord: state.word, score1: state.score1, score2: state.score2, reason }^);
echo     if ^(state.score1 ^>= 3 ^|^| state.score2 ^>= 3^) {
echo       const matchWinner = state.score1 ^>= 3 ? state.socket1Id : state.socket2Id;
echo       const winnerPId = matchWinner === state.socket1Id ? state.player1Id : state.player2Id;
echo       await this.playerRepo.increment^({ id: winnerPId }, 'totalWins', 1^).catch^(^(^) =^> {}^);
echo       await this.matchRepo.update^(matchId, { status: 'completed', score1: state.score1, score2: state.score2 }^).catch^(^(^) =^> {}^);
echo       this.emitFn^(matchId, 'matchEnd', { winner: matchWinner, score1: state.score1, score2: state.score2 }^);
echo       this.cleanup^(matchId^); return;
echo     }
echo     setTimeout^(^(^) =^> this.startNextRound^(matchId^), 3000^);
echo   }
echo.
echo   async startNextRound^(matchId: string^) {
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return;
echo     state.roundNumber++;
echo     state.word = WORDS[Math.floor^(Math.random^(^) * WORDS.length^)];
echo     state.revealedTiles = new Array^(state.word.length^).fill^(false^);
echo     state.guessesThisTick = new Map^(^);
echo     const round = this.roundRepo.create^({ match: { id: matchId } as any, word: state.word, revealedTiles: state.revealedTiles, roundNumber: state.roundNumber, winner: null }^);
echo     await this.roundRepo.save^(round^).catch^(^(^) =^> {}^);
echo     state.roundId = round.id;
echo     this.emitFn^(matchId, 'newRound', { roundNumber: state.roundNumber, wordLength: state.word.length, score1: state.score1, score2: state.score2 }^);
echo     this.startTick^(matchId^);
echo   }
echo.
echo   submitGuess^(socketId: string, guessText: string^) {
echo     const matchId = this.socketToMatch.get^(socketId^);
echo     if ^(!matchId^) return { accepted: false, reason: 'Not in a match' };
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return { accepted: false, reason: 'Match not found' };
echo     if ^(!state.tickActive^) return { accepted: false, reason: 'late submission' };
echo     if ^(state.guessesThisTick.has^(socketId^)^) return { accepted: false, reason: 'Already guessed this tick' };
echo     state.guessesThisTick.set^(socketId, guessText.trim^(^)^);
echo     if ^(guessText.trim^(^).toLowerCase^(^) === state.word.toLowerCase^(^)^) {
echo       const other = socketId === state.socket1Id ? state.socket2Id : state.socket1Id;
echo       if ^(state.guessesThisTick.has^(other^) ^&^& state.guessesThisTick.get^(other^)!.toLowerCase^(^) === state.word.toLowerCase^(^)^) {
echo         if ^(state.tickInterval^) clearTimeout^(state.tickInterval^); state.tickActive = false; this.endRound^(matchId, null, 'draw'^);
echo       } else {
echo         if ^(state.tickInterval^) clearTimeout^(state.tickInterval^); state.tickActive = false;
echo         if ^(socketId === state.socket1Id^) state.score1++; else state.score2++;
echo         this.endRound^(matchId, socketId, 'correct'^);
echo       }
echo     }
echo     return { accepted: true };
echo   }
echo.
echo   handleDisconnect^(socketId: string^) {
echo     if ^(this.waitingPlayer?.socketId === socketId^) { this.waitingPlayer = null; return; }
echo     const matchId = this.socketToMatch.get^(socketId^);
echo     if ^(!matchId^) return;
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return;
echo     const winner = socketId === state.socket1Id ? state.socket2Id : state.socket1Id;
echo     if ^(state.tickInterval^) clearTimeout^(state.tickInterval^);
echo     state.tickActive = false;
echo     this.emitFn^(matchId, 'opponentDisconnected', { winner }^);
echo     this.cleanup^(matchId^);
echo   }
echo.
echo   private cleanup^(matchId: string^) {
echo     const state = this.matches.get^(matchId^);
echo     if ^(!state^) return;
echo     if ^(state.tickInterval^) clearTimeout^(state.tickInterval^);
echo     this.socketToMatch.delete^(state.socket1Id^);
echo     this.socketToMatch.delete^(state.socket2Id^);
echo     this.matches.delete^(matchId^);
echo   }
echo }
) > backend\src\game\game.service.ts

:: game.gateway.ts
(
echo import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect, MessageBody, ConnectedSocket } from '@nestjs/websockets';
echo import { Server, Socket } from 'socket.io';
echo import { GameService } from './game.service';
echo.
echo @WebSocketGateway^({ cors: { origin: '*' } }^)
echo export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
echo   @WebSocketServer^(^) server: Server;
echo   constructor^(private readonly gameService: GameService^) {}
echo.
echo   afterInit^(^) {
echo     this.gameService.setEmitFn^(^(matchId, event, data^) =^> {
echo       this.server.to^(matchId^).emit^(event, data^);
echo     }^);
echo   }
echo.
echo   handleConnection^(client: Socket^) { console.log^('Connected: ' + client.id^); }
echo.
echo   handleDisconnect^(client: Socket^) {
echo     setTimeout^(^(^) =^> this.gameService.handleDisconnect^(client.id^), 5000^);
echo   }
echo.
echo   @SubscribeMessage^('joinLobby'^)
echo   async handleJoinLobby^(@ConnectedSocket^(^) client: Socket, @MessageBody^(^) data: { username: string }^) {
echo     client.emit^('waiting', { message: 'Looking for opponent...' }^);
echo     const result = await this.gameService.tryMatch^(client.id, data.username^);
echo     if ^(result.matched ^&^& result.matchId^) {
echo       const state = this.gameService.getState^(result.matchId^);
echo       if ^(!state^) return;
echo       const s1 = this.server.sockets.sockets.get^(state.socket1Id^);
echo       const s2 = this.server.sockets.sockets.get^(state.socket2Id^);
echo       if ^(s1^) s1.join^(result.matchId^);
echo       if ^(s2^) s2.join^(result.matchId^);
echo       this.server.to^(result.matchId^).emit^('matchStart', { matchId: result.matchId, wordLength: state.word.length, score1: 0, score2: 0 }^);
echo       s1?.emit^('yourId', { socketId: state.socket1Id }^);
echo       s2?.emit^('yourId', { socketId: state.socket2Id }^);
echo     }
echo   }
echo.
echo   @SubscribeMessage^('submitGuess'^)
echo   handleGuess^(@ConnectedSocket^(^) client: Socket, @MessageBody^(^) data: { guessText: string }^) {
echo     const result = this.gameService.submitGuess^(client.id, data.guessText^);
echo     client.emit^('guessAck', result^);
echo   }
echo }
) > backend\src\game\game.gateway.ts

echo Backend source files created!
echo Now creating frontend page...

:: layout.tsx
(
echo import type { Metadata } from 'next';
echo import './globals.css';
echo export const metadata: Metadata = { title: 'Hidden Word Duel', description: 'Multiplayer word guessing game' };
echo export default function RootLayout^({ children }: { children: React.ReactNode }^) {
echo   return ^(^<html lang="en"^>^<body^>{children}^</body^>^</html^>^);
echo }
) > frontend\src\app\layout.tsx

echo All files created successfully!
echo.
echo ================================================
echo NOW RUN THESE COMMANDS:
echo.
echo 1. cd backend
echo 2. npm install
echo 3. cd ..\frontend
echo 4. npm install
echo ================================================
