import { OnGatewayConnection, OnGatewayDisconnect } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
export declare class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private waitingPlayer;
    private matches;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinLobby(client: Socket, data: {
        username: string;
    }): void;
    handleGuess(client: Socket, data: {
        guessText: string;
    }): void;
}
