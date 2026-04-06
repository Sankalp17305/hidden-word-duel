import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: { origin: "*" },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private waitingPlayer: Socket | null = null;

  private matches: any = {};

  handleConnection(client: Socket) {
    console.log(`Connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Disconnected: ${client.id}`);
  }

  // ✅ MATCHMAKING
  @SubscribeMessage("joinLobby")
  handleJoinLobby(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { username: string },
  ) {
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

    // 🔥 START GAME
    this.server.to(matchId).emit("matchStart", {
      matchId,
      wordLength: word.length,
      roundNumber: 1,
      score1: 0,
      score2: 0,
    });

    // 🔥 TICK SYSTEM (REVEAL LETTERS)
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
      } else {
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

  // ✅ GUESS HANDLING
  @SubscribeMessage("submitGuess")
  handleGuess(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { guessText: string },
  ) {
    const matchId = Object.keys(this.matches).find((id) =>
      this.matches[id].players.includes(client.id),
    );

    if (!matchId) return;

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
    } else {
      client.emit("guessAck", { accepted: true });
    }
  }
}
