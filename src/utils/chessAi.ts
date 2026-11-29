import { Chess, Move, PieceSymbol } from 'chess.js';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Positional bonus for center control & development (from White's perspective, rank 8 -> rank 1)
const PAWN_PST = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const KNIGHT_PST = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];

/**
 * Evaluates board position in centipawns from White's perspective (+ = White ahead, - = Black ahead).
 */
export function evaluateBoardCentipawns(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -9999 : 9999;
  }
  if (game.isDraw() || game.isStalemate()) {
    return 0;
  }

  const board = game.board();
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      let val = PIECE_VALUES[piece.type];
      const idx = piece.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      if (piece.type === 'p') val += PAWN_PST[idx];
      if (piece.type === 'n') val += KNIGHT_PST[idx];
      score += piece.color === 'w' ? val : -val;
    }
  }

  return score;
}

/**
 * Returns material balance and captured pieces relative to starting 39-point set.
 */
export function getCapturedMaterial(game: Chess): {
  capturedByWhite: PieceSymbol[];
  capturedByBlack: PieceSymbol[];
  whiteAdvantage: number;
} {
  const initialCounts: Record<'w' | 'b', Record<Exclude<PieceSymbol, 'k'>, number>> = {
    w: { q: 1, r: 2, b: 2, n: 2, p: 8 },
    b: { q: 1, r: 2, b: 2, n: 2, p: 8 },
  };

  const board = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type !== 'k') {
        initialCounts[p.color][p.type] = Math.max(0, initialCounts[p.color][p.type] - 1);
      }
    }
  }

  const order: Exclude<PieceSymbol, 'k'>[] = ['q', 'r', 'b', 'n', 'p'];
  const points: Record<Exclude<PieceSymbol, 'k'>, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 };

  const capturedByWhite: PieceSymbol[] = [];
  const capturedByBlack: PieceSymbol[] = [];
  let whiteCapturedPts = 0;
  let blackCapturedPts = 0;

  for (const type of order) {
    for (let i = 0; i < initialCounts.b[type]; i++) {
      capturedByWhite.push(type);
      whiteCapturedPts += points[type];
    }
    for (let i = 0; i < initialCounts.w[type]; i++) {
      capturedByBlack.push(type);
      blackCapturedPts += points[type];
    }
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: whiteCapturedPts - blackCapturedPts,
  };
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const scoreA = (a.captured ? PIECE_VALUES[a.captured] : 0) + (a.san.includes('+') ? 40 : 0);
    const scoreB = (b.captured ? PIECE_VALUES[b.captured] : 0) + (b.san.includes('+') ? 40 : 0);
    return scoreB - scoreA;
  });
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizingWhite: boolean
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoardCentipawns(game);
  }

  const moves = orderMoves(game.moves({ verbose: true }));

  if (isMaximizingWhite) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      if (evalScore > maxEval) maxEval = evalScore;
      if (evalScore > alpha) alpha = evalScore;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      if (evalScore < minEval) minEval = evalScore;
      if (evalScore < beta) beta = evalScore;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function chooseBestBotMove(fen: string, opponentElo: number): Move | null {
  const game = new Chess(fen);
  const moves = orderMoves(game.moves({ verbose: true }));
  if (moves.length === 0) return null;

  const isWhiteTurn = game.turn() === 'w';
  const depth = opponentElo >= 1650 ? 3 : 2;

  let bestMove = moves[0];
  let bestEval = isWhiteTurn ? -Infinity : Infinity;

  // Small jitter for variety among equally good opening moves
  const candidatePool: { move: Move; score: number }[] = [];

  for (const move of moves) {
    game.move(move);
    const evalScore = minimax(game, depth - 1, -Infinity, Infinity, !isWhiteTurn);
    game.undo();

    candidatePool.push({ move, score: evalScore });

    if (isWhiteTurn && evalScore > bestEval) {
      bestEval = evalScore;
      bestMove = move;
    } else if (!isWhiteTurn && evalScore < bestEval) {
      bestEval = evalScore;
      bestMove = move;
    }
  }

  // Slight human-like imperfection for sub-1600 ratings
  if (opponentElo < 1560 && candidatePool.length > 1) {
    const sorted = [...candidatePool].sort((a, b) =>
      isWhiteTurn ? b.score - a.score : a.score - b.score
    );
    if (Math.abs(sorted[0].score - sorted[1].score) < 35 && Math.random() < 0.3) {
      return sorted[1].move;
    }
  }

  return bestMove;
}
