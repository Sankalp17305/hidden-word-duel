"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
let GameGateway = class GameGateway {
    constructor() {
        this.waitingPlayer = null;
        this.matches = {};
    }
    handleConnection(client) {
        console.log(`Connected: ${client.id}`);
    }
    handleDisconnect(client) {
        console.log(`Disconnected: ${client.id}`);
    }
    handleJoinLobby(client, data) {
        console.log("JOIN:", client.id);
        if (!this.waitingPlayer) {
            this.waitingPlayer = client;
            client.emit("waiting");
            return;
        }
        const player1 = this.waitingPlayer;
        const player2 = client;
        this.waitingPlayer = null;
        const matchId = `match-${player1.id}-${player2.id}`;
        player1.join(matchId);
        player2.join(matchId);
        console.log("MATCH CREATED");
        const word = "APPLE";
        this.matches[matchId] = {
            word: word.toUpperCase(),
            revealed: Array(word.length).fill(null),
            players: [player1.id, player2.id],
            guessed: false,
            interval: null,
        };
        const match = this.matches[matchId];
        this.server.to(matchId).emit("matchStart", {
            matchId,
            wordLength: word.length,
            roundNumber: 1,
            score1: 0,
            score2: 0,
        });
        let index = 0;
        match.interval = setInterval(() => {
            if (!match || match.guessed) {
                clearInterval(match.interval);
                return;
            }
            if (index < match.word.length) {
                const letter = match.word[index];
                match.revealed[index] = letter;
                this.server.to(matchId).emit("revealTile", {
                    index,
                    letter,
                });
                index++;
            }
            else {
                clearInterval(match.interval);
                this.server.to(matchId).emit("roundEnd", {
                    revealedWord: match.word,
                    winner: null,
                    score1: 0,
                    score2: 0,
                    reason: "timeout",
                });
            }
        }, 5000);
        player1.emit("yourId", { socketId: player1.id });
        player2.emit("yourId", { socketId: player2.id });
    }
    handleGuess(client, data) {
        const matchId = Object.keys(this.matches).find((id) => this.matches[id].players.includes(client.id));
        if (!matchId)
            return;
        const match = this.matches[matchId];
        if (match.guessed) {
            client.emit("guessAck", { accepted: false });
            return;
        }
        if (data.guessText.toUpperCase() === match.word) {
            match.guessed = true;
            clearInterval(match.interval);
            const [p1, p2] = match.players;
            this.server.to(matchId).emit("roundEnd", {
                revealedWord: match.word,
                winner: client.id,
                score1: client.id === p1 ? 1 : 0,
                score2: client.id === p2 ? 1 : 0,
            });
            client.emit("guessAck", { accepted: true });
        }
        else {
            client.emit("guessAck", { accepted: true });
        }
    }
};
exports.GameGateway = GameGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], GameGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)("joinLobby"),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], GameGateway.prototype, "handleJoinLobby", null);
__decorate([
    (0, websockets_1.SubscribeMessage)("submitGuess"),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], GameGateway.prototype, "handleGuess", null);
exports.GameGateway = GameGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: { origin: "*" },
    })
], GameGateway);
//# sourceMappingURL=game.gateway.js.map