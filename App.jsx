import { useEffect, useMemo, useState } from "react";
import "./styles.css";

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getResult(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: [] };
}

export default function Home() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [current, setCurrent] = useState("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [round, setRound] = useState(1);
  const [isSettled, setIsSettled] = useState(false);

  const result = useMemo(() => getResult(board), [board]);
  const isDraw = !result.winner && board.every(Boolean);
  const isOver = Boolean(result.winner) || isDraw;

  useEffect(() => {
    if (!isOver || isSettled) return;
    setScores((previous) => ({
      ...previous,
      ...(result.winner
        ? { [result.winner]: previous[result.winner] + 1 }
        : { draws: previous.draws + 1 }),
    }));
    setIsSettled(true);
  }, [isOver, isSettled, result.winner]);

  function play(index) {
    if (board[index] || isOver) return;
    const next = [...board];
    next[index] = current;
    setBoard(next);
    setCurrent(current === "X" ? "O" : "X");
  }

  function nextRound() {
    setBoard(Array(9).fill(null));
    setCurrent(round % 2 === 0 ? "X" : "O");
    setRound((value) => value + 1);
    setIsSettled(false);
  }

  function resetMatch() {
    setBoard(Array(9).fill(null));
    setCurrent("X");
    setScores({ X: 0, O: 0, draws: 0 });
    setRound(1);
    setIsSettled(false);
  }

  const status = result.winner
    ? `${result.winner} takes the round!`
    : isDraw
      ? "A beautiful draw"
      : `${current}'s turn`;

  return (
    <main className="game-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <section className="game-card" aria-label="Tic tac toe game">
        <header className="topbar">
          <a className="brand" href="#game" aria-label="Gridlock home">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span>GRIDLOCK</span>
          </a>
          <button className="reset-button" onClick={resetMatch} type="button">
            <span aria-hidden="true">↻</span> Reset match
          </button>
        </header>

        <div className="hero-copy">
          <span className="eyebrow">ROUND {String(round).padStart(2, "0")}</span>
          <h1>Classic game.<br /><em>Electric energy.</em></h1>
          <p>Three in a row takes the glow. Pass the device and claim the grid.</p>
        </div>

        <div className="scoreboard" aria-label="Match score">
          <div className={`score x-score ${!isOver && current === "X" ? "active" : ""}`}>
            <span className="score-symbol">X</span>
            <span className="score-label">PLAYER ONE</span>
            <strong>{String(scores.X).padStart(2, "0")}</strong>
          </div>
          <div className="score draws-score">
            <span className="score-symbol">—</span>
            <span className="score-label">DRAWS</span>
            <strong>{String(scores.draws).padStart(2, "0")}</strong>
          </div>
          <div className={`score o-score ${!isOver && current === "O" ? "active" : ""}`}>
            <span className="score-symbol">O</span>
            <span className="score-label">PLAYER TWO</span>
            <strong>{String(scores.O).padStart(2, "0")}</strong>
          </div>
        </div>

        <div id="game" className="play-zone">
          <div className="status-row" aria-live="polite">
            <span className={`turn-dot ${result.winner ?? current}`} />
            <span>{status}</span>
          </div>

          <div className="board" role="grid" aria-label="Tic tac toe board">
            {board.map((cell, index) => (
              <button
                className={`cell ${cell ? cell.toLowerCase() : ""} ${result.line.includes(index) ? "winner" : ""}`}
                key={index}
                onClick={() => play(index)}
                disabled={Boolean(cell) || isOver}
                aria-label={cell ? `Cell ${index + 1}: ${cell}` : `Cell ${index + 1}: empty`}
                role="gridcell"
              >
                {cell && <span>{cell}</span>}
              </button>
            ))}
          </div>

          <button className={`next-button ${isOver ? "visible" : ""}`} onClick={nextRound} type="button" disabled={!isOver}>
            Next round <span aria-hidden="true">→</span>
          </button>
        </div>

        <footer>
          <span><kbd>Tap</kbd> a square to play</span>
          <span>First to three wins the bragging rights ✦</span>
        </footer>
      </section>
    </main>
  );
}
