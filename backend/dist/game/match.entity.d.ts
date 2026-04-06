import { Player } from '../player/player.entity';
export declare class Match {
    id: string;
    player1: Player;
    player2: Player;
    score1: number;
    score2: number;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}
