import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Move, Square } from 'chess.js';
import type { ActiveMatchConfig, PlayerProfile } from '../types/chess';
import { ASSETS } from '../data/mockClubData';
import { chooseBestBotMove, evaluateBoardCentipawns, getCapturedMaterial } from '../utils/chessAi';
import { soundEngine } from '../utils/sound';
import { Avatar } from './Avatar';
import { ChessPieceSvg, CountryFlag, MiniPieceIcon } from './ChessPieces';

interface ActiveGameplayViewProps {
  match: ActiveMatchConfig;
  profile: PlayerProfile;
  isDark: boolean;
  onToggleTheme: () => void;
  onExitHome: () => void;
  onMatchFinished: (result: {
    outcome: 'Win' | 'Draw' | 'Loss';
    eloDelta: number;
    movesCount: number;
    pgnMoves: string[];
    finalFen: string;
    reason: string;
  }) => void;
  onRematch: () => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export const ActiveGameplayView: React.FC<ActiveGameplayViewProps> = ({
  match,
  profile,
  isDark,
  onToggleTheme,
  onExitHome,
  onMatchFinished,
  onRematch,
}) => {
  const [fen, setFen] = useState(match.initialFen);
  const [fenStack, setFenStack] = useState<string[]>([match.initialFen]);
  const [movePairs, setMovePairs] = useState<string[]>(match.initialMoveHistory);
  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);

  const [playerSeconds, setPlayerSeconds] = useState(match.initialPlayerSeconds);
  const [opponentSeconds, setOpponentSeconds] = useState(match.initialOpponentSeconds);

  const [boardFlipped, setBoardFlipped] = useState(match.playerColor === 'b');
  const [isMuted, setIsMuted] = useState(soundEngine.muted);
  const [showMenuSheet, setShowMenuSheet] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [gameOverState, setGameOverState] = useState<{
    outcome: 'Win' | 'Draw' | 'Loss';
    reason: string;
    eloDelta: number;
  } | null>(null);

  const botTimeoutRef = useRef<number | null>(null);
  const reportedRef = useRef(false);

  // Reset when a brand new match config arrives
  useEffect(() => {
    setFen(match.initialFen);
    setFenStack([match.initialFen]);
    setMovePairs(match.initialMoveHistory);
    setSelectedSq(null);
    setLastMove(null);
    setPendingPromotion(null);
    setPlayerSeconds(match.initialPlayerSeconds);
    setOpponentSeconds(match.initialOpponentSeconds);
    setBoardFlipped(match.playerColor === 'b');
    setGameOverState(null);
    setConfirmResign(false);
    setShowMenuSheet(false);
    setToastMessage(null);
    reportedRef.current = false;
  }, [match]);

  const game = useMemo(() => new Chess(fen), [fen]);
  const turn = game.turn();
  const isPlayerTurn = match.isLocalPassAndPlay ? true : turn === match.playerColor;

  const evalCentipawns = useMemo(() => evaluateBoardCentipawns(game), [game]);
  const evalDisplay = useMemo(() => {
    if (Math.abs(evalCentipawns) >= 9000) {
      return evalCentipawns > 0 ? '#+' : '#-';
    }
    const pawns = evalCentipawns / 100;
    return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(1)}`;
  }, [evalCentipawns]);

  // Clamp bar percentage between 12% and 88%
  const whiteFillPercent = useMemo(() => {
    const clamped = Math.max(-700, Math.min(700, evalCentipawns));
    return Math.round(50 + (clamped / 700) * 38);
  }, [evalCentipawns]);

  const material = useMemo(() => getCapturedMaterial(game), [game]);

  const legalTargets = useMemo(() => {
    if (!selectedSq) return new Set<Square>();
    const moves = game.moves({ square: selectedSq, verbose: true });
    return new Set(moves.map((m) => m.to as Square));
  }, [game, selectedSq]);

  const finishMatch = (outcome: 'Win' | 'Draw' | 'Loss', reason: string) => {
    if (reportedRef.current) return;
    reportedRef.current = true;
    const eloDelta =
      match.isLocalPassAndPlay
        ? 0
        : outcome === 'Win'
          ? 12
          : outcome === 'Loss'
            ? -8
            : 1;
    if (outcome === 'Win') {
      soundEngine.playVictory();
    }
    setGameOverState({ outcome, reason, eloDelta });
    onMatchFinished({
      outcome,
      eloDelta,
      movesCount: Math.max(1, movePairs.length),
      pgnMoves: movePairs,
      finalFen: fen,
      reason,
    });
  };

  // Detect natural chess.js game over states
  useEffect(() => {
    if (gameOverState) return;
    if (game.isCheckmate()) {
      const winnerColor = turn === 'w' ? 'b' : 'w';
      if (match.isLocalPassAndPlay) {
        finishMatch('Win', `${winnerColor === 'w' ? 'White' : 'Black'} wins by checkmate`);
      } else {
        const playerWon = winnerColor === match.playerColor;
        finishMatch(playerWon ? 'Win' : 'Loss', playerWon ? 'You won by checkmate' : `${match.opponent.username} won by checkmate`);
      }
    } else if (game.isStalemate()) {
      finishMatch('Draw', 'Draw by stalemate');
    } else if (game.isInsufficientMaterial()) {
      finishMatch('Draw', 'Draw by insufficient material');
    } else if (game.isThreefoldRepetition()) {
      finishMatch('Draw', 'Draw by threefold repetition');
    } else if (game.isDraw()) {
      finishMatch('Draw', 'Draw by 50-move rule');
    }
  }, [fen]);

  // Live countdown clocks
  useEffect(() => {
    if (gameOverState) return;
    const timer = window.setInterval(() => {
      if (turn === match.playerColor) {
        setPlayerSeconds((prev) => {
          if (prev <= 1) {
            finishMatch(match.isLocalPassAndPlay ? 'Loss' : 'Loss', 'Time expired');
            return 0;
          }
          return prev - 1;
        });
      } else {
        setOpponentSeconds((prev) => {
          if (prev <= 1) {
            finishMatch('Win', `${match.opponent.username} flagged on time`);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [turn, gameOverState, match]);

  // Bot move execution
  useEffect(() => {
    if (match.isLocalPassAndPlay || gameOverState) return;
    if (turn !== match.playerColor && !game.isGameOver()) {
      botTimeoutRef.current = window.setTimeout(() => {
        const botMove = chooseBestBotMove(fen, match.opponent.elo);
        if (botMove) {
          applyMoveObject(botMove);
        }
      }, 650);
    }
    return () => {
      if (botTimeoutRef.current) {
        clearTimeout(botTimeoutRef.current);
      }
    };
  }, [fen, turn, gameOverState, match]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const applyMoveObject = (moveSpec: { from: string; to: string; promotion?: string } | Move) => {
    const nextGame = new Chess(fen);
    const fullMoveNumber = nextGame.moveNumber();
    const movingColor = nextGame.turn();

    const executed = nextGame.move({
      from: moveSpec.from,
      to: moveSpec.to,
      promotion: moveSpec.promotion || 'q',
    });
    if (!executed) return;

    if (executed.captured) {
      soundEngine.playCapture();
    } else if (nextGame.inCheck()) {
      soundEngine.playCheck();
    } else {
      soundEngine.playMove();
    }

    setFen(nextGame.fen());
    setFenStack((prev) => [...prev, nextGame.fen()]);
    setLastMove({ from: executed.from as Square, to: executed.to as Square });
    setSelectedSq(null);
    setPendingPromotion(null);

    if (match.incrementSeconds > 0) {
      if (movingColor === match.playerColor) {
        setPlayerSeconds((s) => s + match.incrementSeconds);
      } else {
        setOpponentSeconds((s) => s + match.incrementSeconds);
      }
    }

    setMovePairs((prev) => {
      const updated = [...prev];
      if (movingColor === 'w') {
        updated.push(`${fullMoveNumber}. ${executed.san}`);
      } else if (updated.length > 0 && !updated[updated.length - 1].includes(' ') || updated.length === 0) {
        updated.push(`${fullMoveNumber}... ${executed.san}`);
      } else {
        const lastIdx = updated.length - 1;
        const parts = updated[lastIdx].split(' ');
        if (parts.length === 2) {
          updated[lastIdx] = `${updated[lastIdx]} ${executed.san}`;
        } else {
          updated.push(`${fullMoveNumber}... ${executed.san}`);
        }
      }
      return updated;
    });
  };

  const handleSquareClick = (sq: Square) => {
    if (gameOverState || !isPlayerTurn) return;
    if (!match.isLocalPassAndPlay && turn !== match.playerColor) return;

    const piece = game.get(sq);

    if (selectedSq && legalTargets.has(sq)) {
      const movingPiece = game.get(selectedSq);
      const isPromo =
        movingPiece?.type === 'p' &&
        ((movingPiece.color === 'w' && sq[1] === '8') ||
          (movingPiece.color === 'b' && sq[1] === '1'));

      if (isPromo) {
        setPendingPromotion({ from: selectedSq, to: sq });
        return;
      }

      applyMoveObject({ from: selectedSq, to: sq });
      return;
    }

    if (piece && piece.color === turn) {
      setSelectedSq(sq === selectedSq ? null : sq);
    } else {
      setSelectedSq(null);
    }
  };

  const handleTakeback = () => {
    if (gameOverState) return;
    const stepsBack = match.isLocalPassAndPlay ? 1 : turn === match.playerColor ? 2 : 1;
    if (fenStack.length <= stepsBack) {
      showToast('No earlier move to take back.');
      return;
    }
    const nextStack = fenStack.slice(0, fenStack.length - stepsBack);
    setFenStack(nextStack);
    setFen(nextStack[nextStack.length - 1]);
    setSelectedSq(null);
    setLastMove(null);
    setMovePairs((prev) => prev.slice(0, Math.max(0, prev.length - 1)));
    soundEngine.playMove();
    showToast('Move taken back.');
  };

  const handleOfferDraw = () => {
    if (gameOverState) return;
    if (match.isLocalPassAndPlay) {
      finishMatch('Draw', 'Draw by mutual agreement');
      return;
    }
    // Bot accepts draw if player is ahead or position is roughly balanced
    if (evalCentipawns > -60) {
      finishMatch('Draw', `${match.opponent.username} accepted your draw offer`);
    } else {
      showToast(`${match.opponent.username} declined the draw offer.`);
    }
  };

  const toggleMute = () => {
    soundEngine.muted = !soundEngine.muted;
    setIsMuted(soundEngine.muted);
  };

  const displayRanks = boardFlipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = boardFlipped ? [...FILES].reverse() : FILES;

  const opponentLabel = match.isLocalPassAndPlay ? 'Player 2 (Black)' : match.opponent.username;
  const playerLabel = match.isLocalPassAndPlay ? 'Player 1 (White)' : profile.username;
  const recentThreeMoves = movePairs.slice(-3);

  const opponentAdvantage = -material.whiteAdvantage;
  const playerAdvantage = material.whiteAdvantage;

  return (
    <div className="relative min-h-screen lg:min-h-[calc(100vh-4rem)] w-full max-w-md lg:max-w-none mx-auto overflow-hidden flex flex-col justify-between bg-light-surface dark:bg-dark-surface">
      {/* Photorealistic 3D Chessboard Scene Atmospheric Backdrop */}
      <img
        src={ASSETS.chessBoardScene}
        alt="Luxury wooden and marble chessboard atmosphere"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-35 dark:opacity-30 pointer-events-none select-none"
      />

      {/* Top & Bottom Vignette Scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-light-surface-container-lowest/85 dark:from-dark-surface-container-lowest/85 to-transparent pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-light-surface-container-lowest/90 dark:from-dark-surface-container-lowest/90 to-transparent pointer-events-none"
      />

      {/* Responsive Container: Mobile matches Stitch exact vertical stack; Desktop splits Board + HUD */}
      <div className="relative z-10 w-full max-w-md lg:max-w-6xl mx-auto flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:px-6 lg:py-6 justify-between lg:items-center">
        {/* TOP STACK (Mobile) / RIGHT TOP (Desktop) */}
        <header className="lg:col-span-5 lg:col-start-8 lg:row-start-1 px-page-margin lg:px-0 pt-gutter-md lg:pt-0 flex flex-col self-stretch lg:self-start">
          {/* Main Opponent Frosted Glass Card */}
          <article className="relative z-20 p-gutter-md rounded-lg bg-light-surface-container/85 dark:bg-dark-surface-container/85 backdrop-blur-md border border-light-outline-variant/80 dark:border-dark-outline-variant/80 shadow-2xl flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md min-w-0">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-light-secondary/80 dark:border-dark-secondary/80 shadow-md shrink-0">
                <Avatar src={match.opponent.avatarUrl} alt={opponentLabel} className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-gutter-xs">
                  <h1 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {opponentLabel}
                  </h1>
                  <CountryFlag country={match.opponent.country} />
                </div>
                <p className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {match.isLocalPassAndPlay ? 'Over the board' : `${match.opponent.elo} Elo`}
                </p>
              </div>
            </div>

            <span
              role="status"
              className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full border shrink-0 ${
                turn !== match.playerColor
                  ? 'bg-light-secondary-container/25 dark:bg-dark-secondary-container/25 border-light-secondary dark:border-dark-secondary text-light-secondary dark:text-dark-secondary'
                  : 'bg-light-surface-container-high/90 dark:bg-dark-surface-container-high/90 border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <span className="font-label text-label-sm whitespace-nowrap">
                {turn !== match.playerColor
                  ? match.isLocalPassAndPlay
                    ? 'Black · Move'
                    : 'Black · Thinking'
                  : 'Black · Wait'}
              </span>
            </span>
          </article>

          {/* Cascaded Bottom Row: Captured White Pieces Drawer + Overlapping Gold-Bordered Clock */}
          <div className="flex items-start justify-between px-gutter-sm">
            <div className="relative z-10 -mt-2 pt-3 pb-1.5 px-gutter-md rounded-b-md bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md border-x border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 shadow-xl flex items-center gap-gutter-xs min-h-[30px]">
              {material.capturedByBlack.length > 0 ? (
                material.capturedByBlack.slice(0, 8).map((p, idx) => (
                  <MiniPieceIcon
                    key={`${p}-${idx}`}
                    type={p}
                    className="w-3.5 h-3.5 text-light-on-surface dark:text-dark-on-surface drop-shadow"
                  />
                ))
              ) : (
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  0 captured
                </span>
              )}
              {opponentAdvantage !== 0 && (
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1 tabular-nums">
                  {opponentAdvantage > 0 ? `+${opponentAdvantage}` : opponentAdvantage}
                </span>
              )}
            </div>

            <div
              aria-label={`Opponent clock ${formatClock(opponentSeconds)}`}
              className="relative z-30 -mt-3 px-gutter-md py-gutter-xs rounded-md bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md border border-light-secondary dark:border-dark-secondary shadow-2xl flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-label-md text-light-secondary dark:text-dark-secondary" aria-hidden="true">
                timer
              </span>
              <span className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                {formatClock(opponentSeconds)}
              </span>
            </div>
          </div>
        </header>

        {/* CENTER BOARD + SIDE EVALUATION BAR */}
        <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:row-span-2 relative flex items-center justify-center px-3 lg:px-0 py-2">
          {/* Side Evaluation Bar (Far Left 3D Glass Gauge) */}
          <aside
            aria-label={`Engine evaluation ${evalDisplay}`}
            className="flex flex-col items-center gap-gutter-xs mr-2.5 lg:mr-4 shrink-0"
          >
            <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 px-1.5 py-0.5 rounded-sm border border-light-outline-variant/70 dark:border-dark-outline-variant/70 shadow-md tabular-nums">
              {evalDisplay}
            </span>
            <div className="w-3.5 h-48 sm:h-64 lg:h-80 rounded-full overflow-hidden bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md border border-light-outline-variant/80 dark:border-dark-outline-variant/80 shadow-2xl flex flex-col justify-end p-0.5">
              <div
                style={{ height: `${whiteFillPercent}%` }}
                className="w-full rounded-full bg-gradient-to-t from-light-primary dark:from-dark-primary to-light-on-surface dark:to-dark-on-surface transition-all duration-300"
              />
            </div>
          </aside>

          {/* Interactive 8x8 Luxury Chessboard */}
          <div className="relative w-full max-w-[356px] sm:max-w-[400px] lg:max-w-[540px] aspect-square rounded-lg overflow-hidden border-2 border-light-outline-variant dark:border-dark-outline-variant shadow-2xl grid grid-cols-8 grid-rows-8 select-none">
            {displayRanks.map((rank, rIdx) =>
              displayFiles.map((file, cIdx) => {
                const sq = `${file}${rank}` as Square;
                const boardRow = RANKS.indexOf(rank);
                const boardCol = FILES.indexOf(file);
                const isDarkSq = (boardRow + boardCol) % 2 === 1;
                const piece = game.get(sq);
                const isSelected = selectedSq === sq;
                const isTarget = legalTargets.has(sq);
                const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq);
                const isKingInCheck =
                  game.inCheck() && piece?.type === 'k' && piece.color === turn;

                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => handleSquareClick(sq)}
                    aria-label={`Square ${sq}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''}`}
                    className={`relative flex items-center justify-center cursor-pointer transition-colors duration-100 ${
                      isDarkSq ? 'bg-[#364A42]' : 'bg-[#DFD7C8]'
                    } ${isLastMove ? 'bg-[#EE9800]/35' : ''} ${
                      isSelected ? 'ring-2 ring-inset ring-dark-primary bg-[#4EDEA3]/35' : ''
                    } ${isKingInCheck ? 'bg-[#BA1A1A]/65' : ''}`}
                  >
                    {cIdx === 0 && (
                      <span
                        className={`absolute top-0.5 left-1 text-[9px] lg:text-[11px] font-mono pointer-events-none ${
                          isDarkSq ? 'text-[#DFD7C8]/75' : 'text-[#364A42]/75'
                        }`}
                      >
                        {rank}
                      </span>
                    )}
                    {rIdx === 7 && (
                      <span
                        className={`absolute bottom-0.5 right-1 text-[9px] lg:text-[11px] font-mono pointer-events-none ${
                          isDarkSq ? 'text-[#DFD7C8]/75' : 'text-[#364A42]/75'
                        }`}
                      >
                        {file}
                      </span>
                    )}

                    {piece && (
                      <ChessPieceSvg
                        type={piece.type}
                        color={piece.color}
                        className="w-[82%] h-[82%] drop-shadow-md transition-transform duration-100"
                      />
                    )}

                    {isTarget && !piece && (
                      <span className="w-3 h-3 lg:w-4 lg:h-4 rounded-full bg-light-primary/75 dark:bg-dark-primary/85 pointer-events-none" />
                    )}
                    {isTarget && piece && (
                      <span className="absolute inset-1 rounded-full border-2 border-light-secondary dark:border-dark-secondary pointer-events-none" />
                    )}
                  </button>
                );
              })
            )}

            {/* Toast Notification over board */}
            {toastMessage && (
              <div className="absolute top-3 inset-x-4 z-30 flex justify-center pointer-events-none">
                <div className="px-3 py-1.5 rounded-md bg-dark-surface-container-lowest/95 border border-dark-outline-variant text-dark-on-surface font-label text-label-md shadow-xl">
                  {toastMessage}
                </div>
              </div>
            )}

            {/* Promotion Picker Overlay */}
            {pendingPromotion && (
              <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col items-center gap-3 shadow-2xl">
                  <span className="font-title text-title-md text-dark-on-surface">Promote Pawn</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(['q', 'r', 'b', 'n'] as const).map((promo) => (
                      <button
                        key={promo}
                        type="button"
                        onClick={() =>
                          applyMoveObject({
                            from: pendingPromotion.from,
                            to: pendingPromotion.to,
                            promotion: promo,
                          })
                        }
                        className="w-14 h-14 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant hover:border-dark-primary p-2 cursor-pointer"
                      >
                        <ChessPieceSvg type={promo} color={turn} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Game Over Modal Overlay */}
            {gameOverState && (
              <div className="absolute inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="w-full max-w-xs rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col items-center text-center gap-3 shadow-2xl">
                  <span className="material-symbols-outlined text-3xl text-light-secondary dark:text-dark-secondary material-fill" aria-hidden="true">
                    {gameOverState.outcome === 'Win'
                      ? 'emoji_events'
                      : gameOverState.outcome === 'Draw'
                        ? 'handshake'
                        : 'flag'}
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {gameOverState.outcome === 'Win'
                      ? 'Victory'
                      : gameOverState.outcome === 'Draw'
                        ? 'Match Drawn'
                        : 'Defeat'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {gameOverState.reason}
                  </p>
                  {!match.isLocalPassAndPlay && (
                    <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                      {gameOverState.eloDelta >= 0 ? `+${gameOverState.eloDelta}` : gameOverState.eloDelta} Elo
                    </span>
                  )}
                  <div className="w-full grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={onExitHome}
                      className="py-2.5 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                    >
                      Home
                    </button>
                    <button
                      type="button"
                      onClick={onRematch}
                      className="py-2.5 px-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
                    >
                      Play Again
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM STACK (Mobile) / RIGHT BOTTOM (Desktop) */}
        <footer className="lg:col-span-5 lg:col-start-8 lg:row-start-2 px-page-margin lg:px-0 pb-gutter-lg lg:pb-0 flex flex-col self-stretch lg:self-end">
          {/* Floating Translucent Notation Strip */}
          <div
            aria-label="Recent chess moves"
            className="relative z-10 mb-gutter-md px-gutter-md py-gutter-xs rounded-md bg-light-surface-container-low/80 dark:bg-dark-surface-container-low/80 backdrop-blur-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-xl flex items-center justify-between gap-gutter-sm overflow-x-auto"
          >
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              Moves
            </span>
            <div className="flex items-center gap-gutter-md">
              {recentThreeMoves.length > 0 ? (
                recentThreeMoves.map((moveText, idx) => (
                  <span
                    key={`${moveText}-${idx}`}
                    className={`font-mono text-body-sm tabular-nums whitespace-nowrap ${
                      idx === recentThreeMoves.length - 1
                        ? 'text-light-on-surface dark:text-dark-on-surface'
                        : 'text-light-secondary dark:text-dark-secondary'
                    }`}
                  >
                    {moveText}
                  </span>
                ))
              ) : (
                <span className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  Opening · White to move
                </span>
              )}
            </div>
          </div>

          {/* Resign Inline Confirmation Banner */}
          {confirmResign && !gameOverState && (
            <div className="mb-gutter-sm p-gutter-sm rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex items-center justify-between gap-2">
              <span className="font-label text-label-md">Resign this match?</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmResign(false)}
                  className="px-2.5 py-1 rounded bg-light-surface/80 dark:bg-dark-surface/80 text-light-on-surface dark:text-dark-on-surface font-label text-label-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmResign(false);
                    finishMatch('Loss', 'You resigned the match');
                  }}
                  className="px-2.5 py-1 rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-label-sm cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}

          {/* Captured Black Pieces Tray (stacked slightly behind Player Card) */}
          <div className="relative z-10 -mb-2 pb-3 pt-1.5 px-gutter-md mx-gutter-md rounded-t-md bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md border-x border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 shadow-lg flex items-center justify-between min-h-[30px]">
            <div className="flex items-center gap-gutter-xs">
              {material.capturedByWhite.length > 0 ? (
                material.capturedByWhite.slice(0, 8).map((p, idx) => (
                  <MiniPieceIcon
                    key={`${p}-${idx}`}
                    type={p}
                    className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary"
                  />
                ))
              ) : (
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  0 captured
                </span>
              )}
            </div>
            <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
              {playerAdvantage > 0 ? `+${playerAdvantage} Advantage` : playerAdvantage === 0 ? 'Even' : `${playerAdvantage}`}
            </span>
          </div>

          {/* Player Info Overlay Card + Overlapping Active Clock */}
          <div className="relative z-20">
            <article className="p-gutter-md pb-gutter-xl rounded-lg bg-light-surface-container/85 dark:bg-dark-surface-container/85 backdrop-blur-md border border-light-outline-variant/80 dark:border-dark-outline-variant/80 shadow-2xl flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary ring-2 ring-light-secondary/40 dark:ring-dark-secondary/40 shadow-lg shrink-0">
                  <Avatar src={profile.avatarUrl} alt={playerLabel} className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-gutter-xs">
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {playerLabel}
                    </h2>
                    <CountryFlag country={profile.country} />
                  </div>
                  <p className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {match.isLocalPassAndPlay ? 'White pieces' : `${profile.elo} Elo`}
                  </p>
                </div>
              </div>

              <div
                aria-label={`Your clock ${formatClock(playerSeconds)}`}
                className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 border border-light-primary dark:border-dark-primary ring-1 ring-light-secondary/50 dark:ring-dark-secondary/50 shadow-2xl flex items-center gap-gutter-xs shrink-0"
              >
                <span className="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary" aria-hidden="true" />
                <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums">
                  {formatClock(playerSeconds)}
                </span>
              </div>
            </article>

            {/* Bottom Action Dock */}
            <nav
              aria-label="Match actions"
              className="relative z-30 -mt-4 mx-gutter-sm p-gutter-xs rounded-lg bg-light-surface-container-high/90 dark:bg-dark-surface-container-high/90 backdrop-blur-md border border-light-outline-variant/80 dark:border-dark-outline-variant/80 shadow-2xl grid grid-cols-4 gap-gutter-xs"
            >
              <button
                type="button"
                onClick={() => setConfirmResign((v) => !v)}
                className="flex flex-col items-center justify-center gap-0.5 py-gutter-sm rounded-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-tertiary dark:text-dark-tertiary hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest active:scale-95 transition-transform duration-100 shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">flag</span>
                <span className="font-label text-label-sm">Resign</span>
              </button>

              <button
                type="button"
                onClick={handleOfferDraw}
                className="flex flex-col items-center justify-center gap-0.5 py-gutter-sm rounded-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest active:scale-95 transition-transform duration-100 shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">handshake</span>
                <span className="font-label text-label-sm">Draw</span>
              </button>

              <button
                type="button"
                onClick={handleTakeback}
                className="flex flex-col items-center justify-center gap-0.5 py-gutter-sm rounded-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest active:scale-95 transition-transform duration-100 shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">undo</span>
                <span className="font-label text-label-sm">Takeback</span>
              </button>

              <button
                type="button"
                onClick={() => setShowMenuSheet(true)}
                className="flex flex-col items-center justify-center gap-0.5 py-gutter-sm rounded-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest active:scale-95 transition-transform duration-100 shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
                <span className="font-label text-label-sm">Menu</span>
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Match Menu Drawer/Modal */}
      {showMenuSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Match menu"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Match Controls
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {match.modeLabel} · {match.openingName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMenuSheet(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setBoardFlipped((f) => !f);
                setShowMenuSheet(false);
              }}
              className="w-full px-4 py-3 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-between font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              <span>Flip Board</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">swap_vert</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="w-full px-4 py-3 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-between font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              <span>Sound Effects</span>
              <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                {isMuted ? 'Muted' : 'On'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full px-4 py-3 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-between font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              <span>Appearance</span>
              <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                {isDark ? 'Dark' : 'Light'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMenuSheet(false);
                onRematch();
              }}
              className="w-full px-4 py-3 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-between font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              <span>Restart Match</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">refresh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMenuSheet(false);
                onExitHome();
              }}
              className="w-full px-4 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg text-center cursor-pointer mt-1"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
