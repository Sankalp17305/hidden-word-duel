import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from './match.entity';
import { Round } from './round.entity';
import { Guess } from './guess.entity';
import { Player } from '../player/player.entity';

// ═══════════════════════════════════════════════
//  WORD DATABASE — Categorized with difficulty
// ═══════════════════════════════════════════════
interface WordEntry {
  word: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const WORD_DATABASE: WordEntry[] = [
  // ── Easy (4-letter) ──
  { word: 'bark', category: 'nature', difficulty: 'easy' },
  { word: 'bell', category: 'objects', difficulty: 'easy' },
  { word: 'bird', category: 'animals', difficulty: 'easy' },
  { word: 'blue', category: 'colors', difficulty: 'easy' },
  { word: 'book', category: 'objects', difficulty: 'easy' },
  { word: 'cake', category: 'food', difficulty: 'easy' },
  { word: 'calm', category: 'nature', difficulty: 'easy' },
  { word: 'card', category: 'objects', difficulty: 'easy' },
  { word: 'cold', category: 'nature', difficulty: 'easy' },
  { word: 'dark', category: 'nature', difficulty: 'easy' },
  { word: 'deer', category: 'animals', difficulty: 'easy' },
  { word: 'dish', category: 'food', difficulty: 'easy' },
  { word: 'door', category: 'objects', difficulty: 'easy' },
  { word: 'dust', category: 'nature', difficulty: 'easy' },
  { word: 'edge', category: 'objects', difficulty: 'easy' },
  { word: 'face', category: 'body', difficulty: 'easy' },
  { word: 'fast', category: 'nature', difficulty: 'easy' },
  { word: 'fire', category: 'nature', difficulty: 'easy' },
  { word: 'fish', category: 'animals', difficulty: 'easy' },
  { word: 'flag', category: 'objects', difficulty: 'easy' },
  { word: 'frog', category: 'animals', difficulty: 'easy' },
  { word: 'game', category: 'tech', difficulty: 'easy' },
  { word: 'gate', category: 'objects', difficulty: 'easy' },
  { word: 'gold', category: 'colors', difficulty: 'easy' },
  { word: 'hand', category: 'body', difficulty: 'easy' },
  { word: 'hill', category: 'nature', difficulty: 'easy' },
  { word: 'home', category: 'objects', difficulty: 'easy' },
  { word: 'hope', category: 'nature', difficulty: 'easy' },
  { word: 'iron', category: 'objects', difficulty: 'easy' },
  { word: 'jump', category: 'nature', difficulty: 'easy' },
  { word: 'king', category: 'nature', difficulty: 'easy' },
  { word: 'kite', category: 'objects', difficulty: 'easy' },
  { word: 'lake', category: 'nature', difficulty: 'easy' },
  { word: 'lamp', category: 'objects', difficulty: 'easy' },
  { word: 'leaf', category: 'nature', difficulty: 'easy' },
  { word: 'lime', category: 'food', difficulty: 'easy' },
  { word: 'lion', category: 'animals', difficulty: 'easy' },
  { word: 'lock', category: 'objects', difficulty: 'easy' },
  { word: 'love', category: 'nature', difficulty: 'easy' },
  { word: 'mask', category: 'objects', difficulty: 'easy' },
  { word: 'maze', category: 'objects', difficulty: 'easy' },
  { word: 'milk', category: 'food', difficulty: 'easy' },
  { word: 'mint', category: 'food', difficulty: 'easy' },
  { word: 'moon', category: 'nature', difficulty: 'easy' },
  { word: 'nest', category: 'animals', difficulty: 'easy' },
  { word: 'note', category: 'objects', difficulty: 'easy' },
  { word: 'palm', category: 'nature', difficulty: 'easy' },
  { word: 'peak', category: 'nature', difficulty: 'easy' },
  { word: 'pine', category: 'nature', difficulty: 'easy' },
  { word: 'rain', category: 'nature', difficulty: 'easy' },
  { word: 'ring', category: 'objects', difficulty: 'easy' },
  { word: 'rock', category: 'nature', difficulty: 'easy' },
  { word: 'rose', category: 'nature', difficulty: 'easy' },
  { word: 'sand', category: 'nature', difficulty: 'easy' },
  { word: 'seed', category: 'nature', difficulty: 'easy' },
  { word: 'ship', category: 'objects', difficulty: 'easy' },
  { word: 'silk', category: 'objects', difficulty: 'easy' },
  { word: 'snow', category: 'nature', difficulty: 'easy' },
  { word: 'star', category: 'nature', difficulty: 'easy' },
  { word: 'swan', category: 'animals', difficulty: 'easy' },
  { word: 'tree', category: 'nature', difficulty: 'easy' },
  { word: 'vine', category: 'nature', difficulty: 'easy' },
  { word: 'wave', category: 'nature', difficulty: 'easy' },
  { word: 'wind', category: 'nature', difficulty: 'easy' },
  { word: 'wolf', category: 'animals', difficulty: 'easy' },
  { word: 'yarn', category: 'objects', difficulty: 'easy' },
  { word: 'zinc', category: 'nature', difficulty: 'easy' },

  // ── Medium (5-letter) ──
  { word: 'amber', category: 'colors', difficulty: 'medium' },
  { word: 'angel', category: 'nature', difficulty: 'medium' },
  { word: 'apple', category: 'food', difficulty: 'medium' },
  { word: 'beach', category: 'nature', difficulty: 'medium' },
  { word: 'blaze', category: 'nature', difficulty: 'medium' },
  { word: 'bloom', category: 'nature', difficulty: 'medium' },
  { word: 'brave', category: 'nature', difficulty: 'medium' },
  { word: 'cedar', category: 'nature', difficulty: 'medium' },
  { word: 'chair', category: 'objects', difficulty: 'medium' },
  { word: 'chess', category: 'tech', difficulty: 'medium' },
  { word: 'cliff', category: 'nature', difficulty: 'medium' },
  { word: 'cloud', category: 'nature', difficulty: 'medium' },
  { word: 'coral', category: 'nature', difficulty: 'medium' },
  { word: 'crane', category: 'animals', difficulty: 'medium' },
  { word: 'crisp', category: 'food', difficulty: 'medium' },
  { word: 'crown', category: 'objects', difficulty: 'medium' },
  { word: 'dance', category: 'nature', difficulty: 'medium' },
  { word: 'dream', category: 'nature', difficulty: 'medium' },
  { word: 'eagle', category: 'animals', difficulty: 'medium' },
  { word: 'ember', category: 'nature', difficulty: 'medium' },
  { word: 'flame', category: 'nature', difficulty: 'medium' },
  { word: 'flint', category: 'nature', difficulty: 'medium' },
  { word: 'forge', category: 'objects', difficulty: 'medium' },
  { word: 'frost', category: 'nature', difficulty: 'medium' },
  { word: 'ghost', category: 'nature', difficulty: 'medium' },
  { word: 'globe', category: 'objects', difficulty: 'medium' },
  { word: 'grape', category: 'food', difficulty: 'medium' },
  { word: 'grove', category: 'nature', difficulty: 'medium' },
  { word: 'haven', category: 'nature', difficulty: 'medium' },
  { word: 'ivory', category: 'colors', difficulty: 'medium' },
  { word: 'jewel', category: 'objects', difficulty: 'medium' },
  { word: 'lemon', category: 'food', difficulty: 'medium' },
  { word: 'lunar', category: 'nature', difficulty: 'medium' },
  { word: 'magic', category: 'nature', difficulty: 'medium' },
  { word: 'mango', category: 'food', difficulty: 'medium' },
  { word: 'maple', category: 'nature', difficulty: 'medium' },
  { word: 'marsh', category: 'nature', difficulty: 'medium' },
  { word: 'oasis', category: 'nature', difficulty: 'medium' },
  { word: 'ocean', category: 'nature', difficulty: 'medium' },
  { word: 'olive', category: 'food', difficulty: 'medium' },
  { word: 'onion', category: 'food', difficulty: 'medium' },
  { word: 'otter', category: 'animals', difficulty: 'medium' },
  { word: 'peach', category: 'food', difficulty: 'medium' },
  { word: 'pearl', category: 'objects', difficulty: 'medium' },
  { word: 'piano', category: 'objects', difficulty: 'medium' },
  { word: 'plume', category: 'nature', difficulty: 'medium' },
  { word: 'prize', category: 'objects', difficulty: 'medium' },
  { word: 'queen', category: 'nature', difficulty: 'medium' },
  { word: 'raven', category: 'animals', difficulty: 'medium' },
  { word: 'river', category: 'nature', difficulty: 'medium' },
  { word: 'shade', category: 'nature', difficulty: 'medium' },
  { word: 'shark', category: 'animals', difficulty: 'medium' },
  { word: 'slate', category: 'nature', difficulty: 'medium' },
  { word: 'solar', category: 'tech', difficulty: 'medium' },
  { word: 'spice', category: 'food', difficulty: 'medium' },
  { word: 'steel', category: 'objects', difficulty: 'medium' },
  { word: 'storm', category: 'nature', difficulty: 'medium' },
  { word: 'table', category: 'objects', difficulty: 'medium' },
  { word: 'thorn', category: 'nature', difficulty: 'medium' },
  { word: 'tiger', category: 'animals', difficulty: 'medium' },
  { word: 'torch', category: 'objects', difficulty: 'medium' },
  { word: 'vivid', category: 'colors', difficulty: 'medium' },
  { word: 'water', category: 'nature', difficulty: 'medium' },
  { word: 'whale', category: 'animals', difficulty: 'medium' },
  { word: 'yacht', category: 'objects', difficulty: 'medium' },
  { word: 'zebra', category: 'animals', difficulty: 'medium' },

  // ── Hard (6-7 letter) ──
  { word: 'anchor', category: 'objects', difficulty: 'hard' },
  { word: 'aurora', category: 'nature', difficulty: 'hard' },
  { word: 'beacon', category: 'objects', difficulty: 'hard' },
  { word: 'breeze', category: 'nature', difficulty: 'hard' },
  { word: 'bridge', category: 'objects', difficulty: 'hard' },
  { word: 'candle', category: 'objects', difficulty: 'hard' },
  { word: 'canyon', category: 'nature', difficulty: 'hard' },
  { word: 'castle', category: 'objects', difficulty: 'hard' },
  { word: 'cobalt', category: 'colors', difficulty: 'hard' },
  { word: 'copper', category: 'nature', difficulty: 'hard' },
  { word: 'cosmos', category: 'nature', difficulty: 'hard' },
  { word: 'crisis', category: 'nature', difficulty: 'hard' },
  { word: 'dagger', category: 'objects', difficulty: 'hard' },
  { word: 'dragon', category: 'animals', difficulty: 'hard' },
  { word: 'falcon', category: 'animals', difficulty: 'hard' },
  { word: 'galaxy', category: 'nature', difficulty: 'hard' },
  { word: 'garden', category: 'nature', difficulty: 'hard' },
  { word: 'glacier', category: 'nature', difficulty: 'hard' },
  { word: 'goblet', category: 'objects', difficulty: 'hard' },
  { word: 'golden', category: 'colors', difficulty: 'hard' },
  { word: 'harbor', category: 'nature', difficulty: 'hard' },
  { word: 'jaguar', category: 'animals', difficulty: 'hard' },
  { word: 'jungle', category: 'nature', difficulty: 'hard' },
  { word: 'legend', category: 'nature', difficulty: 'hard' },
  { word: 'marble', category: 'objects', difficulty: 'hard' },
  { word: 'meadow', category: 'nature', difficulty: 'hard' },
  { word: 'mirror', category: 'objects', difficulty: 'hard' },
  { word: 'mystic', category: 'nature', difficulty: 'hard' },
  { word: 'nebula', category: 'nature', difficulty: 'hard' },
  { word: 'orchid', category: 'nature', difficulty: 'hard' },
  { word: 'palace', category: 'objects', difficulty: 'hard' },
  { word: 'parrot', category: 'animals', difficulty: 'hard' },
  { word: 'pebble', category: 'nature', difficulty: 'hard' },
  { word: 'pirate', category: 'nature', difficulty: 'hard' },
  { word: 'python', category: 'animals', difficulty: 'hard' },
  { word: 'quartz', category: 'nature', difficulty: 'hard' },
  { word: 'ripple', category: 'nature', difficulty: 'hard' },
  { word: 'rocket', category: 'tech', difficulty: 'hard' },
  { word: 'safari', category: 'nature', difficulty: 'hard' },
  { word: 'salmon', category: 'animals', difficulty: 'hard' },
  { word: 'shadow', category: 'nature', difficulty: 'hard' },
  { word: 'shield', category: 'objects', difficulty: 'hard' },
  { word: 'silver', category: 'colors', difficulty: 'hard' },
  { word: 'sphinx', category: 'nature', difficulty: 'hard' },
  { word: 'summit', category: 'nature', difficulty: 'hard' },
  { word: 'sunset', category: 'nature', difficulty: 'hard' },
  { word: 'temple', category: 'objects', difficulty: 'hard' },
  { word: 'throne', category: 'objects', difficulty: 'hard' },
  { word: 'timber', category: 'nature', difficulty: 'hard' },
  { word: 'trophy', category: 'objects', difficulty: 'hard' },
  { word: 'tunnel', category: 'objects', difficulty: 'hard' },
  { word: 'turtle', category: 'animals', difficulty: 'hard' },
  { word: 'velvet', category: 'objects', difficulty: 'hard' },
  { word: 'viking', category: 'nature', difficulty: 'hard' },
  { word: 'violet', category: 'colors', difficulty: 'hard' },
  { word: 'vortex', category: 'nature', difficulty: 'hard' },
  { word: 'wizard', category: 'nature', difficulty: 'hard' },
  { word: 'zenith', category: 'nature', difficulty: 'hard' },
  { word: 'zephyr', category: 'nature', difficulty: 'hard' },
];

// ═══════════════════════════════════════════════
//  IN-MEMORY MATCH STATE
// ═══════════════════════════════════════════════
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

@Injectable()
export class GameService {
  private matches = new Map<string, MatchState>();
  private socketToMatch = new Map<string, string>();
  private socketToUsername = new Map<string, string>();
  private waitingPlayer: { socketId: string; username: string; difficulty: string } | null = null;
  private emitFn: (matchId: string, event: string, data: any) => void;
  private emitToSocketFn: (socketId: string, event: string, data: any) => void;

  constructor(
    @InjectRepository(Match) private matchRepo: Repository<Match>,
    @InjectRepository(Round) private roundRepo: Repository<Round>,
    @InjectRepository(Guess) private guessRepo: Repository<Guess>,
    @InjectRepository(Player) private playerRepo: Repository<Player>,
  ) {}

  setEmitFn(fn: (matchId: string, event: string, data: any) => void) {
    this.emitFn = fn;
  }

  setEmitToSocketFn(fn: (socketId: string, event: string, data: any) => void) {
    this.emitToSocketFn = fn;
  }

  // ── Player Management ──
  async getOrCreatePlayer(username: string): Promise<Player> {
    let player = await this.playerRepo.findOne({ where: { username } });
    if (!player) {
      player = this.playerRepo.create({ username });
      await this.playerRepo.save(player);
    }
    return player;
  }

  // ── Word Selection ──
  private pickWord(difficulty: string): WordEntry {
    const pool = WORD_DATABASE.filter(w => w.difficulty === difficulty);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ── Matchmaking ──
  async tryMatch(
    socketId: string,
    username: string,
    difficulty: string = 'medium',
  ): Promise<{ matched: boolean; matchId?: string; opponentUsername?: string; playerNumber?: number }> {
    this.socketToUsername.set(socketId, username);

    if (this.waitingPlayer && this.waitingPlayer.socketId !== socketId) {
      const opponent = this.waitingPlayer;
      this.waitingPlayer = null;

      const p1 = await this.getOrCreatePlayer(opponent.username);
      const p2 = await this.getOrCreatePlayer(username);

      const match = this.matchRepo.create({ player1: p1, player2: p2 });
      await this.matchRepo.save(match);

      // Use the higher difficulty between both players
      const diffOrder = { easy: 0, medium: 1, hard: 2 };
      const matchDifficulty = diffOrder[difficulty] >= diffOrder[opponent.difficulty] ? difficulty : opponent.difficulty;
      const wordEntry = this.pickWord(matchDifficulty);
      const revealedTiles = new Array(wordEntry.word.length).fill(false);

      const round = this.roundRepo.create({
        match,
        word: wordEntry.word,
        revealedTiles,
        roundNumber: 1,
        winner: null,
      });
      await this.roundRepo.save(round);

      const state: MatchState = {
        matchId: match.id,
        word: wordEntry.word,
        category: wordEntry.category,
        difficulty: matchDifficulty,
        revealedTiles,
        roundId: round.id,
        roundNumber: 1,
        score1: 0,
        score2: 0,
        player1Id: p1.id,
        player2Id: p2.id,
        socket1Id: opponent.socketId,
        socket2Id: socketId,
        username1: opponent.username,
        username2: username,
        tickActive: false,
        guessesThisTick: new Map(),
        tickInterval: null,
        disconnectTimers: new Map(),
        guessHistory: [],
        hintsUsed: new Map(),
        roundStartTime: Date.now(),
        rematchVotes: new Set(),
        typingPlayers: new Set(),
      };

      this.matches.set(match.id, state);
      this.socketToMatch.set(opponent.socketId, match.id);
      this.socketToMatch.set(socketId, match.id);

      // Increment total games for both
      await this.playerRepo.increment({ id: p1.id }, 'totalGames', 1).catch(() => {});
      await this.playerRepo.increment({ id: p2.id }, 'totalGames', 1).catch(() => {});

      // Start the tick loop
      this.startTick(match.id);

      return { matched: true, matchId: match.id, opponentUsername: opponent.username, playerNumber: 2 };
    } else {
      this.waitingPlayer = { socketId, username, difficulty };
      return { matched: false };
    }
  }

  getMatchIdForSocket(socketId: string): string | null {
    return this.socketToMatch.get(socketId) || null;
  }

  getState(matchId: string): MatchState | null {
    return this.matches.get(matchId) || null;
  }

  getUsernameForSocket(socketId: string): string {
    return this.socketToUsername.get(socketId) || 'Unknown';
  }

  // ── Tick System ──
  startTick(matchId: string) {
    const state = this.matches.get(matchId);
    if (!state) return;

    state.tickActive = true;
    state.guessesThisTick = new Map();

    // Category hint: reveal category after 2nd tile
    const revealedCount = state.revealedTiles.filter(v => v).length;
    const categoryHint = revealedCount >= 2 ? state.category : null;

    this.emitFn(matchId, 'tickStart', {
      roundId: state.roundId,
      revealedTiles: state.revealedTiles,
      word: state.word.split('').map((l, i) => state.revealedTiles[i] ? l : null),
      timeLeft: 5,
      categoryHint,
    });

    state.tickInterval = setTimeout(() => this.processTick(matchId), 5000);
  }

  async processTick(matchId: string) {
    const state = this.matches.get(matchId);
    if (!state) return;

    state.tickActive = false;

    // Check guesses
    const correctGuessers: string[] = [];
    for (const [socketId, guessText] of state.guessesThisTick.entries()) {
      const isCorrect = guessText.toLowerCase() === state.word.toLowerCase();
      if (isCorrect) correctGuessers.push(socketId);

      // Save to DB
      const playerId = socketId === state.socket1Id ? state.player1Id : state.player2Id;
      await this.guessRepo.save(this.guessRepo.create({
        round: { id: state.roundId } as any,
        player: { id: playerId } as any,
        guess: guessText,
        isCorrect,
      })).catch(() => {});

      // Update player stats
      await this.playerRepo.increment({ id: playerId }, 'totalGuesses', 1).catch(() => {});
      if (isCorrect) {
        await this.playerRepo.increment({ id: playerId }, 'correctGuesses', 1).catch(() => {});
      }
    }

    if (correctGuessers.length > 0) {
      let winnerId: string | null = null;
      if (correctGuessers.length >= 2) {
        winnerId = null; // Draw
      } else {
        winnerId = correctGuessers[0];
        if (winnerId === state.socket1Id) state.score1++;
        else state.score2++;
      }
      await this.endRound(matchId, winnerId, 'correct');
    } else {
      // Reveal a tile
      const hidden = state.revealedTiles.map((v, i) => (!v ? i : -1)).filter(i => i >= 0);
      if (hidden.length === 0) {
        await this.endRound(matchId, null, 'allRevealed');
        return;
      }
      const revealIdx = hidden[Math.floor(Math.random() * hidden.length)];
      state.revealedTiles[revealIdx] = true;

      this.emitFn(matchId, 'revealTile', {
        index: revealIdx,
        letter: state.word[revealIdx],
        revealedTiles: state.revealedTiles,
      });

      if (state.revealedTiles.every(v => v)) {
        await this.endRound(matchId, null, 'allRevealed');
      } else {
        this.startTick(matchId);
      }
    }
  }

  // ── Round End ──
  async endRound(matchId: string, winnerSocketId: string | null, reason: string) {
    const state = this.matches.get(matchId);
    if (!state) return;

    if (state.tickInterval) clearTimeout(state.tickInterval);

    const winnerPlayerId = winnerSocketId === state.socket1Id ? state.player1Id
      : winnerSocketId === state.socket2Id ? state.player2Id : null;
    await this.roundRepo.update(state.roundId, {
      winner: winnerPlayerId ? { id: winnerPlayerId } as any : null,
      endedAt: new Date(),
      revealedTiles: state.revealedTiles,
    }).catch(() => {});

    const roundDuration = Math.round((Date.now() - state.roundStartTime) / 1000);

    this.emitFn(matchId, 'roundEnd', {
      winner: winnerSocketId,
      winnerUsername: winnerSocketId === state.socket1Id ? state.username1
        : winnerSocketId === state.socket2Id ? state.username2 : null,
      revealedWord: state.word,
      category: state.category,
      score1: state.score1,
      score2: state.score2,
      reason,
      roundDuration,
      guessHistory: state.guessHistory,
    });

    // Check match over
    if (state.score1 >= 3 || state.score2 >= 3) {
      const matchWinnerSocket = state.score1 >= 3 ? state.socket1Id : state.socket2Id;
      const matchLoserSocket = state.score1 >= 3 ? state.socket2Id : state.socket1Id;
      const winnerPId = matchWinnerSocket === state.socket1Id ? state.player1Id : state.player2Id;
      const loserPId = matchLoserSocket === state.socket1Id ? state.player1Id : state.player2Id;

      // Update winner stats
      await this.playerRepo.increment({ id: winnerPId }, 'totalWins', 1).catch(() => {});
      const winner = await this.playerRepo.findOne({ where: { id: winnerPId } });
      if (winner) {
        winner.currentStreak++;
        if (winner.currentStreak > winner.bestStreak) winner.bestStreak = winner.currentStreak;
        await this.playerRepo.save(winner).catch(() => {});
      }

      // Update loser stats
      await this.playerRepo.increment({ id: loserPId }, 'totalLosses', 1).catch(() => {});
      await this.playerRepo.update(loserPId, { currentStreak: 0 }).catch(() => {});

      await this.matchRepo.update(matchId, {
        status: 'completed',
        score1: state.score1,
        score2: state.score2,
      }).catch(() => {});

      const winnerStats = await this.playerRepo.findOne({ where: { id: winnerPId } });

      this.emitFn(matchId, 'matchEnd', {
        winner: matchWinnerSocket,
        score1: state.score1,
        score2: state.score2,
        winnerStreak: winnerStats?.currentStreak || 1,
        winnerBestStreak: winnerStats?.bestStreak || 1,
      });

      // Don't cleanup yet — allow rematch
      return;
    }

    // Start next round after 4 seconds
    setTimeout(() => this.startNextRound(matchId), 4000);
  }

  // ── Next Round ──
  async startNextRound(matchId: string) {
    const state = this.matches.get(matchId);
    if (!state) return;

    state.roundNumber++;
    const wordEntry = this.pickWord(state.difficulty);
    state.word = wordEntry.word;
    state.category = wordEntry.category;
    state.revealedTiles = new Array(state.word.length).fill(false);
    state.guessesThisTick = new Map();
    state.guessHistory = [];
    state.roundStartTime = Date.now();

    const round = this.roundRepo.create({
      match: { id: matchId } as any,
      word: state.word,
      revealedTiles: state.revealedTiles,
      roundNumber: state.roundNumber,
      winner: null,
    });
    await this.roundRepo.save(round).catch(() => {});
    state.roundId = round.id;

    this.emitFn(matchId, 'newRound', {
      roundNumber: state.roundNumber,
      wordLength: state.word.length,
      score1: state.score1,
      score2: state.score2,
      difficulty: state.difficulty,
    });

    this.startTick(matchId);
  }

  // ── Submit Guess ──
  submitGuess(socketId: string, guessText: string): { accepted: boolean; reason?: string } {
    const matchId = this.socketToMatch.get(socketId);
    if (!matchId) return { accepted: false, reason: 'Not in a match' };

    const state = this.matches.get(matchId);
    if (!state) return { accepted: false, reason: 'Match not found' };

    if (!state.tickActive) return { accepted: false, reason: 'Time expired' };
    if (state.guessesThisTick.has(socketId)) return { accepted: false, reason: 'Already guessed this tick' };

    const trimmed = guessText.trim();
    if (!trimmed) return { accepted: false, reason: 'Empty guess' };

    state.guessesThisTick.set(socketId, trimmed);

    const isCorrect = trimmed.toLowerCase() === state.word.toLowerCase();
    const username = socketId === state.socket1Id ? state.username1 : state.username2;

    // Add to guess history
    state.guessHistory.push({
      socketId,
      username,
      guessText: trimmed,
      isCorrect,
      timestamp: Date.now(),
    });

    // Broadcast guess made (don't reveal the text to opponent, just that a guess was made)
    const otherSocket = socketId === state.socket1Id ? state.socket2Id : state.socket1Id;
    this.emitToSocketFn(otherSocket, 'opponentGuessed', { username });

    if (isCorrect) {
      const otherGuess = state.guessesThisTick.get(otherSocket);
      if (otherGuess && otherGuess.toLowerCase() === state.word.toLowerCase()) {
        // Both correct — draw
        if (state.tickInterval) clearTimeout(state.tickInterval);
        state.tickActive = false;
        this.endRound(matchId, null, 'draw');
      } else {
        // Instant win
        if (state.tickInterval) clearTimeout(state.tickInterval);
        state.tickActive = false;
        if (socketId === state.socket1Id) state.score1++;
        else state.score2++;
        this.endRound(matchId, socketId, 'correct');
      }
    }

    return { accepted: true };
  }

  // ── Hint System ──
  requestHint(socketId: string): { success: boolean; hint?: string; reason?: string } {
    const matchId = this.socketToMatch.get(socketId);
    if (!matchId) return { success: false, reason: 'Not in a match' };

    const state = this.matches.get(matchId);
    if (!state) return { success: false, reason: 'Match not found' };

    const hintsUsed = state.hintsUsed.get(socketId) || 0;
    if (hintsUsed >= 2) return { success: false, reason: 'Max hints reached (2 per round)' };

    state.hintsUsed.set(socketId, hintsUsed + 1);

    // Generate hint based on category
    const hint = `Category: ${state.category.charAt(0).toUpperCase() + state.category.slice(1)} • ${state.word.length} letters`;

    return { success: true, hint };
  }

  // ── Typing Indicator ──
  setTyping(socketId: string, isTyping: boolean) {
    const matchId = this.socketToMatch.get(socketId);
    if (!matchId) return;

    const state = this.matches.get(matchId);
    if (!state) return;

    const otherSocket = socketId === state.socket1Id ? state.socket2Id : state.socket1Id;
    this.emitToSocketFn(otherSocket, 'opponentTyping', { isTyping });
  }

  // ── Chat / Emotes ──
  sendEmote(socketId: string, emoteId: string) {
    const matchId = this.socketToMatch.get(socketId);
    if (!matchId) return;

    const state = this.matches.get(matchId);
    if (!state) return;

    const username = socketId === state.socket1Id ? state.username1 : state.username2;
    this.emitFn(matchId, 'emoteReceived', { socketId, username, emoteId });
  }

  // ── Rematch ──
  async voteRematch(socketId: string): Promise<{ rematch: boolean }> {
    const matchId = this.socketToMatch.get(socketId);
    if (!matchId) return { rematch: false };

    const state = this.matches.get(matchId);
    if (!state) return { rematch: false };

    state.rematchVotes.add(socketId);

    // Notify other player
    const otherSocket = socketId === state.socket1Id ? state.socket2Id : state.socket1Id;
    this.emitToSocketFn(otherSocket, 'rematchRequested', {
      username: socketId === state.socket1Id ? state.username1 : state.username2,
    });

    if (state.rematchVotes.has(state.socket1Id) && state.rematchVotes.has(state.socket2Id)) {
      // Both want rematch — reset!
      state.score1 = 0;
      state.score2 = 0;
      state.roundNumber = 0;
      state.guessHistory = [];
      state.hintsUsed = new Map();
      state.rematchVotes = new Set();

      // Increment games again
      await this.playerRepo.increment({ id: state.player1Id }, 'totalGames', 1).catch(() => {});
      await this.playerRepo.increment({ id: state.player2Id }, 'totalGames', 1).catch(() => {});

      this.emitFn(matchId, 'rematchAccepted', {});

      // Start a new round
      setTimeout(() => this.startNextRound(matchId), 1500);
      return { rematch: true };
    }

    return { rematch: false };
  }

  // ── Leaderboard ──
  async getLeaderboard(): Promise<any[]> {
    const players = await this.playerRepo.find({
      order: { totalWins: 'DESC' },
      take: 20,
    });
    return players.map((p, i) => ({
      rank: i + 1,
      username: p.username,
      totalWins: p.totalWins,
      totalLosses: p.totalLosses,
      totalGames: p.totalGames,
      currentStreak: p.currentStreak,
      bestStreak: p.bestStreak,
      winRate: p.totalGames > 0 ? Math.round((p.totalWins / p.totalGames) * 100) : 0,
      accuracy: p.totalGuesses > 0 ? Math.round((p.correctGuesses / p.totalGuesses) * 100) : 0,
    }));
  }

  // ── Disconnect ──
  handleDisconnect(socketId: string) {
    // Remove from waiting queue
    if (this.waitingPlayer?.socketId === socketId) {
      this.waitingPlayer = null;
      return;
    }

    const matchId = this.socketToMatch.get(socketId);
    if (!matchId) return;

    const state = this.matches.get(matchId);
    if (!state) return;

    const winner = socketId === state.socket1Id ? state.socket2Id : state.socket1Id;
    if (state.tickInterval) clearTimeout(state.tickInterval);
    state.tickActive = false;

    this.emitFn(matchId, 'opponentDisconnected', { winner });
    this.cleanup(matchId);
  }

  private cleanup(matchId: string) {
    const state = this.matches.get(matchId);
    if (!state) return;
    if (state.tickInterval) clearTimeout(state.tickInterval);
    this.socketToMatch.delete(state.socket1Id);
    this.socketToMatch.delete(state.socket2Id);
    this.socketToUsername.delete(state.socket1Id);
    this.socketToUsername.delete(state.socket2Id);
    this.matches.delete(matchId);
  }
}
