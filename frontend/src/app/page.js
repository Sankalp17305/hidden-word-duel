"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════
//  SMALL UTILITY COMPONENTS
// ═══════════════════════════════════════

function ConfettiBurst({ count = 50 }) {
  const colors = ["#6366f1", "#a855f7", "#22c55e", "#f59e0b", "#3b82f6", "#ef4444"];
  const pieces = useRef(
    Array.from({ length: count }, (_, i) => ({
      color: colors[i % colors.length],
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      size: 5 + Math.random() * 7,
      round: Math.random() > 0.5,
      dur: 2 + Math.random() * 2,
    }))
  );
  return (
    <div className="confetti-container">
      {pieces.current.map((p, i) => (
        <div
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

function TimerCircle({ time, maxTime = 5 }) {
  const r = 21;
  const circ = 2 * Math.PI * r;
  const offset = circ - (time / maxTime) * circ;
  const danger = time <= 2;

  return (
    <div className="timer-container">
      <div className={`timer-circle ${danger ? "danger" : ""}`}>
        <svg width="52" height="52" viewBox="0 0 52 52">
          <circle className="track" cx="26" cy="26" r={r} />
          <circle
            className="progress"
            cx="26" cy="26" r={r}
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="timer-num">{time}</span>
      </div>
      <span className="timer-label">seconds</span>
    </div>
  );
}

function Avatar({ name, type = "you" }) {
  const initials = (name || "?").slice(0, 2).toUpperCase();
  return <div className={`avatar avatar-${type}`}>{initials}</div>;
}

// ═══════════════════════════════════════
//  TOAST SYSTEM
// ═══════════════════════════════════════

function useToasts() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const addToast = useCallback((text, type = "info", duration = 3000) => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev.slice(-3), { id, text, type, exiting: false }]);
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
      );
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 300);
    }, duration);
  }, []);

  return { toasts, addToast };
}

function ToastContainer({ toasts }) {
  if (!toasts.length) return null;
  const icons = { success: "✓", danger: "✕", info: "ℹ", warning: "⚠" };
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type} ${t.exiting ? "exit" : ""}`}>
          <span className="toast-icon">{icons[t.type] || "ℹ"}</span>
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════
//  TOP BAR
// ═══════════════════════════════════════

function TopBar({ username, connectionStatus }) {
  return (
    <nav className="top-bar">
      <div className="top-bar-logo">
        <div className="top-bar-logo-icon">W</div>
        <span className="top-bar-logo-text">Hidden Word Duel</span>
      </div>
      <div className="top-bar-right">
        <div className="connection-badge">
          <span className={`connection-dot ${connectionStatus}`} />
          <span>
            {connectionStatus === "online"
              ? "Connected"
              : connectionStatus === "connecting"
              ? "Connecting…"
              : "Offline"}
          </span>
        </div>
        {username && (
          <div className="user-chip">
            <Avatar name={username} type="you" />
            <span>{username}</span>
          </div>
        )}
      </div>
    </nav>
  );
}

// ═══════════════════════════════════════
//  HOME SCREEN
// ═══════════════════════════════════════

function HomeScreen({ username, setUsername, onConnect }) {
  function handleKeyDown(e) {
    if (e.key === "Enter") onConnect();
  }

  return (
    <div className="card fade-up" style={{ maxWidth: 420 }}>
      <div className="card-body" style={{ textAlign: "center" }}>
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              width: 56,
              height: 56,
              margin: "0 auto 16px",
              background: "linear-gradient(135deg, var(--accent), #a855f7)",
              borderRadius: "var(--radius-lg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "white",
              boxShadow: "var(--shadow-glow)",
            }}
          >
            W
          </div>
          <h1 className="heading-xl" style={{ marginBottom: 6 }}>
            Hidden Word Duel
          </h1>
          <p className="text-body">
            Guess the hidden word before your opponent. First to 3 wins.
          </p>
        </div>

        <div className="divider" />

        <div style={{ textAlign: "left", marginBottom: 20 }}>
          <label htmlFor="username-input" className="input-label">
            Display Name
          </label>
          <input
            id="username-input"
            className="input"
            placeholder="Enter your name…"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            maxLength={20}
            autoFocus
          />
        </div>

        <button
          id="find-match-btn"
          className="btn btn-primary"
          onClick={onConnect}
          disabled={!username.trim()}
          style={{ width: "100%" }}
        >
          Find Match
        </button>

        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 20 }}>
          <span className="badge badge-accent">2 Players</span>
          <span className="badge badge-accent">Real-Time</span>
          <span className="badge badge-accent">Best of 5</span>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  WAITING SCREEN
// ═══════════════════════════════════════

function WaitingScreen({ onCancel }) {
  return (
    <div className="card fade-up waiting-card" style={{ maxWidth: 460 }}>
      <div className="card-body" style={{ textAlign: "center" }}>
        <div className="pulse-ring">
          <div className="pulse-ring-inner">⚔</div>
        </div>
        <h2 className="heading-lg" style={{ marginBottom: 6 }}>
          Finding an opponent…
        </h2>
        <p className="text-body" style={{ marginBottom: 24 }}>
          You'll be matched as soon as another player joins.
        </p>

        <div className="divider" />

        <div style={{ marginBottom: 20 }}>
          <p className="text-caption" style={{ marginBottom: 12 }}>How to Play</p>
          <div className="rules-grid">
            <div className="rule-item">
              <span className="rule-icon">🔤</span>
              <span className="rule-text">A hidden word is chosen each round</span>
            </div>
            <div className="rule-item">
              <span className="rule-icon">⏱</span>
              <span className="rule-text">A new letter is revealed every 5 seconds</span>
            </div>
            <div className="rule-item">
              <span className="rule-icon">🎯</span>
              <span className="rule-text">Guess the word before your opponent</span>
            </div>
            <div className="rule-item">
              <span className="rule-icon">🏆</span>
              <span className="rule-text">First player to 3 points wins the match</span>
            </div>
          </div>
        </div>

        <button className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  PLAYING SCREEN
// ═══════════════════════════════════════

function PlayingScreen({
  username,
  opponentName,
  wordTiles,
  guess,
  setGuess,
  onSubmitGuess,
  guessSubmitted,
  timeLeft,
  maxTime,
  score1,
  score2,
  roundNumber,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!guessSubmitted && inputRef.current) {
      inputRef.current.focus();
    }
  }, [guessSubmitted, wordTiles]);

  function handleKeyDown(e) {
    if (e.key === "Enter") onSubmitGuess();
  }

  return (
    <div className="card scale-in" style={{ maxWidth: 520 }}>
      {/* Score Bar */}
      <div className="card-header">
        <div className="score-strip">
          <div className="score-player">
            <Avatar name={username} type="you" />
            <span className="score-name">{username || "You"}</span>
            <span className="score-num">{score1}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <span className="score-divider">vs</span>
            <span className="text-caption" style={{ fontSize: "0.6rem" }}>Round {roundNumber}</span>
          </div>

          <div className="score-player right">
            <Avatar name={opponentName} type="opp" />
            <span className="score-name">{opponentName || "Opponent"}</span>
            <span className="score-num">{score2}</span>
          </div>
        </div>

        {/* Round progress dots */}
        <div className="round-dots" style={{ marginTop: 12 }}>
          {[0, 1, 2].map((i) => (
            <span
              key={`you-${i}`}
              className={`round-dot ${i < score1 ? "won" : ""}`}
              title={`Your point ${i + 1}`}
            />
          ))}
          <span style={{ width: 12 }} />
          {[0, 1, 2].map((i) => (
            <span
              key={`opp-${i}`}
              className={`round-dot ${i < score2 ? "lost" : ""}`}
              title={`Opponent point ${i + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="card-body">
        {/* Timer */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <TimerCircle time={timeLeft} maxTime={maxTime} />
        </div>

        {/* Word Tiles */}
        <div className="tiles-row" style={{ marginBottom: 28 }}>
          {wordTiles.map((letter, i) => (
            <div key={i} className={`tile ${letter ? "revealed" : "hidden"}`}>
              {letter || "·"}
            </div>
          ))}
        </div>

        {/* Guess Input */}
        <div style={{ display: "flex", gap: 8, position: "relative" }}>
          <div style={{ flex: 1, position: "relative" }} className={guessSubmitted ? "guess-locked" : ""}>
            <input
              ref={inputRef}
              id="guess-input"
              className="input"
              placeholder="Type your guess…"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={guessSubmitted}
              autoComplete="off"
              style={{ paddingRight: 40 }}
            />
          </div>
          <button
            id="guess-btn"
            className="btn btn-primary btn-icon"
            onClick={onSubmitGuess}
            disabled={guessSubmitted || !guess.trim()}
            title="Submit guess"
          >
            →
          </button>
        </div>

        {guessSubmitted && (
          <p
            className="fade-in"
            style={{
              textAlign: "center",
              marginTop: 12,
              fontSize: "0.8rem",
              color: "var(--success)",
              fontWeight: 500,
            }}
          >
            Guess locked in — waiting for tick to end
          </p>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  ROUND END SCREEN
// ═══════════════════════════════════════

function RoundEndScreen({ result, revealedWord, score1, score2, username, opponentName, roundNumber }) {
  const type = result === "win" ? "win" : result === "lose" ? "lose" : "draw";

  const config = {
    win: { emoji: "🎉", title: "You won the round!", sub: "Great guess!" },
    lose: { emoji: "😤", title: "Opponent won this round", sub: "Better luck next time" },
    draw: { emoji: "⚡", title: "No winner this round", sub: "The word was revealed or draw" },
  };

  const c = config[type];

  return (
    <div className="card scale-in" style={{ maxWidth: 440 }}>
      <div className="card-body">
        <div className={`result-banner ${type}`}>
          <div className="result-emoji">{c.emoji}</div>
          <div className="result-title">{c.title}</div>
          <div className="result-sub">{c.sub}</div>
        </div>

        {/* Revealed word */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <p className="text-caption" style={{ marginBottom: 10 }}>The word was</p>
          <div className="revealed-word">
            {(revealedWord || "").split("").map((ch, i) => (
              <div key={i} className="revealed-letter">{ch}</div>
            ))}
          </div>
        </div>

        {/* Score */}
        <div className="score-strip" style={{ marginBottom: 16 }}>
          <div className="score-player">
            <Avatar name={username} type="you" />
            <span className="score-name">{username || "You"}</span>
            <span className="score-num">{score1}</span>
          </div>
          <span className="score-divider">–</span>
          <div className="score-player right">
            <Avatar name={opponentName} type="opp" />
            <span className="score-name">{opponentName || "Opponent"}</span>
            <span className="score-num">{score2}</span>
          </div>
        </div>

        <p className="text-body" style={{ textAlign: "center" }}>
          Next round starts in a few seconds…
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  MATCH END SCREEN
// ═══════════════════════════════════════

function MatchEndScreen({ matchWinner, score1, score2, username, opponentName, onPlayAgain }) {
  const won = matchWinner === "you";

  return (
    <div className="card scale-in" style={{ maxWidth: 440 }}>
      <div className="card-body" style={{ textAlign: "center" }}>
        <div className={`result-banner ${won ? "win" : "lose"}`}>
          <div className="result-emoji">{won ? "🏆" : "💀"}</div>
          <div className="result-title">{won ? "Victory!" : "Defeat"}</div>
          <div className="result-sub">
            {won ? "You dominated the match!" : "Your opponent won the match"}
          </div>
        </div>

        <div className="score-strip" style={{ marginBottom: 20 }}>
          <div className="score-player">
            <Avatar name={username} type="you" />
            <span className="score-name">{username || "You"}</span>
            <span className="score-num">{score1}</span>
          </div>
          <span className="score-divider">–</span>
          <div className="score-player right">
            <Avatar name={opponentName} type="opp" />
            <span className="score-name">{opponentName || "Opponent"}</span>
            <span className="score-num">{score2}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            id="play-again-btn"
            className="btn btn-primary"
            onClick={onPlayAgain}
            style={{ flex: 1 }}
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  DISCONNECTED SCREEN
// ═══════════════════════════════════════

function DisconnectedScreen({ onPlayAgain }) {
  return (
    <div className="card fade-up" style={{ maxWidth: 400 }}>
      <div className="card-body" style={{ textAlign: "center" }}>
        <div className="result-banner lose">
          <div className="result-emoji">🔌</div>
          <div className="result-title">Opponent Disconnected</div>
          <div className="result-sub">The match has ended</div>
        </div>
        <button className="btn btn-primary" onClick={onPlayAgain} style={{ width: "100%" }}>
          Back to Lobby
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  MAIN PAGE — ORCHESTRATOR
// ═══════════════════════════════════════

export default function Home() {
  // State
  const [gameState, setGameState] = useState("home"); // home | waiting | playing | roundEnd | matchEnd | disconnected
  const [connectionStatus, setConnectionStatus] = useState("offline"); // offline | connecting | online
  const [username, setUsername] = useState("");
  const [opponentName, setOpponentName] = useState("");
  const [wordTiles, setWordTiles] = useState([]);
  const [guess, setGuess] = useState("");
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [timeLeft, setTimeLeft] = useState(5);
  const [maxTime, setMaxTime] = useState(5);
  const [revealedWord, setRevealedWord] = useState("");
  const [roundResult, setRoundResult] = useState("draw");
  const [matchWinner, setMatchWinner] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [guessSubmitted, setGuessSubmitted] = useState(false);
  const [roundNumber, setRoundNumber] = useState(1);

  const socketRef = useRef(null);
  const timerRef = useRef(null);
  const mySocketIdRef = useRef("");
  const { toasts, addToast } = useToasts();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Connect & wire up socket
  const connect = useCallback(async () => {
    if (!username.trim()) return;
    setConnectionStatus("connecting");

    const { io } = await import("socket.io-client");
    const socket = io("http://127.0.0.1:3001", { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnectionStatus("online");
      socket.emit("joinLobby", { username });
    });

    socket.on("disconnect", () => {
      setConnectionStatus("offline");
    });

    socket.on("connect_error", () => {
      setConnectionStatus("offline");
      addToast("Cannot reach game server", "danger");
      setGameState("home");
    });

    socket.on("yourId", (data) => {
      mySocketIdRef.current = data.socketId;
    });

    socket.on("waiting", () => {
      setGameState("waiting");
    });

    socket.on("matchStart", (data) => {
      setGameState("playing");
      setWordTiles(new Array(data.wordLength).fill(null));
      setScore1(data.score1 ?? 0);
      setScore2(data.score2 ?? 0);
      setRoundNumber(data.roundNumber ?? 1);
      setGuess("");
      setGuessSubmitted(false);
      setShowConfetti(false);
      addToast("Match found! Game starting.", "success");
    });

    socket.on("newRound", (data) => {
      setGameState("playing");
      setWordTiles(new Array(data.wordLength).fill(null));
      setScore1(data.score1 ?? score1);
      setScore2(data.score2 ?? score2);
      setRoundNumber(data.roundNumber ?? roundNumber + 1);
      setGuess("");
      setGuessSubmitted(false);
    });

    socket.on("tickStart", (data) => {
      if (timerRef.current) clearInterval(timerRef.current);

      const t0 = data.timeLeft ?? data.time ?? 5;
      let t = t0;
      setTimeLeft(t);
      setMaxTime(t0);
      setGuessSubmitted(false);
      setGuess("");

      timerRef.current = setInterval(() => {
        t--;
        setTimeLeft(t);
        if (t <= 0) clearInterval(timerRef.current);
      }, 1000);
    });

    socket.on("revealTile", (data) => {
      setWordTiles((prev) => {
        const next = [...prev];
        next[data.index] = data.letter;
        return next;
      });
    });

    socket.on("roundEnd", (data) => {
      if (timerRef.current) clearInterval(timerRef.current);

      setGameState("roundEnd");
      setRevealedWord(data.revealedWord);
      setScore1(data.score1 ?? score1);
      setScore2(data.score2 ?? score2);

      if (!data.winner) {
        setRoundResult("draw");
      } else if (data.winner === mySocketIdRef.current) {
        setRoundResult("win");
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3500);
      } else {
        setRoundResult("lose");
      }
    });

    socket.on("matchEnd", (data) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setScore1(data.score1 ?? score1);
      setScore2(data.score2 ?? score2);
      setGameState("matchEnd");

      if (data.winner === mySocketIdRef.current) {
        setMatchWinner("you");
        setShowConfetti(true);
      } else {
        setMatchWinner("opponent");
      }
    });

    socket.on("opponentDisconnected", () => {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameState("disconnected");
      addToast("Your opponent disconnected", "warning");
    });

    socket.on("guessAck", (data) => {
      if (data?.accepted !== false) {
        setGuessSubmitted(true);
        addToast("Guess submitted!", "success", 2000);
      } else {
        addToast(data.reason || "Guess rejected", "danger", 2500);
      }
    });
  }, [username, addToast]);

  function submitGuess() {
    if (!guess.trim() || guessSubmitted) return;
    socketRef.current?.emit("submitGuess", { guessText: guess });
  }

  function resetToHome() {
    socketRef.current?.disconnect();
    socketRef.current = null;
    setGameState("home");
    setConnectionStatus("offline");
    setShowConfetti(false);
    setMatchWinner("");
    setGuess("");
    setGuessSubmitted(false);
  }

  // ═══ RENDER ═══
  return (
    <div className="app-shell">
      <TopBar username={gameState !== "home" ? username : ""} connectionStatus={connectionStatus} />
      <ToastContainer toasts={toasts} />
      {showConfetti && <ConfettiBurst />}

      <main className="main-content">
        {gameState === "home" && (
          <HomeScreen
            username={username}
            setUsername={setUsername}
            onConnect={connect}
          />
        )}

        {gameState === "waiting" && (
          <WaitingScreen onCancel={resetToHome} />
        )}

        {gameState === "playing" && (
          <PlayingScreen
            username={username}
            opponentName={opponentName}
            wordTiles={wordTiles}
            guess={guess}
            setGuess={setGuess}
            onSubmitGuess={submitGuess}
            guessSubmitted={guessSubmitted}
            timeLeft={timeLeft}
            maxTime={maxTime}
            score1={score1}
            score2={score2}
            roundNumber={roundNumber}
          />
        )}

        {gameState === "roundEnd" && (
          <RoundEndScreen
            result={roundResult}
            revealedWord={revealedWord}
            score1={score1}
            score2={score2}
            username={username}
            opponentName={opponentName}
            roundNumber={roundNumber}
          />
        )}

        {gameState === "matchEnd" && (
          <MatchEndScreen
            matchWinner={matchWinner}
            score1={score1}
            score2={score2}
            username={username}
            opponentName={opponentName}
            onPlayAgain={resetToHome}
          />
        )}

        {gameState === "disconnected" && (
          <DisconnectedScreen onPlayAgain={resetToHome} />
        )}
      </main>
    </div>
  );
}
