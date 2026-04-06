import { Repository } from 'typeorm';
import { Match } from './match.entity';
import { Round } from './round.entity';
import { Guess } from './guess.entity';
import { Player } from '../player/player.entity';
interface GuessRecord {
    socketId: string;
    username: string;
    guessText: string;
    isCorrect: boolean;
    timestamp: number;
}
interface MatchState {
    matchId: string;
    word: string;
    category: string;
    difficulty: string;
    revealedTiles: boolean[];
    roundId: string;
    roundNumber: number;
    score1: number;
    score2: number;
    player1Id: string;
    player2Id: string;
    socket1Id: string;
    socket2Id: string;
    username1: string;
    username2: string;
    tickActive: boolean;
    guessesThisTick: Map<string, string>;
    tickInterval: NodeJS.Timeout | null;
    disconnectTimers: Map<string, NodeJS.Timeout>;
    guessHistory: GuessRecord[];
    hintsUsed: Map<string, number>;
    roundStartTime: number;
    rematchVotes: Set<string>;
    typingPlayers: Set<string>;
}
export declare class GameService {
    private matchRepo;
    private roundRepo;
    private guessRepo;
    private playerRepo;
    private matches;
    private socketToMatch;
    private socketToUsername;
    private waitingPlayer;
    private emitFn;
    private emitToSocketFn;
    constructor(matchRepo: Repository<Match>, roundRepo: Repository<Round>, guessRepo: Repository<Guess>, playerRepo: Repository<Player>);
    setEmitFn(fn: (matchId: string, event: string, data: any) => void): void;
    setEmitToSocketFn(fn: (socketId: string, event: string, data: any) => void): void;
    getOrCreatePlayer(username: string): Promise<Player>;
    private pickWord;
    tryMatch(socketId: string, username: string, difficulty?: string): Promise<{
        matched: boolean;
        matchId?: string;
        opponentUsername?: string;
        playerNumber?: number;
    }>;
    getMatchIdForSocket(socketId: string): string | null;
    getState(matchId: string): MatchState | null;
    getUsernameForSocket(socketId: string): string;
    startTick(matchId: string): void;
    processTick(matchId: string): Promise<void>;
    endRound(matchId: string, winnerSocketId: string | null, reason: string): Promise<void>;
    startNextRound(matchId: string): Promise<void>;
    submitGuess(socketId: string, guessText: string): {
        accepted: boolean;
        reason?: string;
    };
    requestHint(socketId: string): {
        success: boolean;
        hint?: string;
        reason?: string;
    };
    setTyping(socketId: string, isTyping: boolean): void;
    sendEmote(socketId: string, emoteId: string): void;
    voteRematch(socketId: string): Promise<{
        rematch: boolean;
    }>;
    getLeaderboard(): Promise<any[]>;
    handleDisconnect(socketId: string): void;
    private cleanup;
}
export {};
