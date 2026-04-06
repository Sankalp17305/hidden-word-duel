# Hidden Word Duel

A real-time multiplayer word guessing game for two players.

## Tech Stack
- **Frontend:** Next.js 14, React, Tailwind CSS
- **Backend:** NestJS, WebSocket (Socket.io)
- **Database:** PostgreSQL with TypeORM
- **Containerization:** Docker + Docker Compose

## How to Run

### Option 1: Docker (easiest)
```bash
docker-compose up
```
Then open http://localhost:3000

### Option 2: Manual
```bash
# Terminal 1 - Database
docker-compose up postgres

# Terminal 2 - Backend
cd backend
npm install
npm run start:dev

# Terminal 3 - Frontend
cd frontend
npm install
npm run dev
```

## Game Rules
- Two players connect and are matched automatically
- A random word is chosen and shown as hidden tiles
- Every 5 seconds (one tick), a new letter is revealed
- Players submit one guess per tick
- First to 3 points wins the match
- If both guess correctly on same tick = draw (no points)

## WebSocket Events
| Event | Direction | Description |
|-------|-----------|-------------|
| joinLobby | Client→Server | Join matchmaking |
| submitGuess | Client→Server | Submit word guess |
| matchStart | Server→Client | Match found, game starts |
| tickStart | Server→Client | New tick begins |
| revealTile | Server→Client | Letter revealed |
| roundEnd | Server→Client | Round finished |
| matchEnd | Server→Client | Match finished |
