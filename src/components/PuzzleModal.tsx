import React, { useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import type { DailyPuzzleData } from '../types/chess';
import { ChessPieceSvg } from './ChessPieces';
import { soundEngine } from '../utils/sound';

interface PuzzleModalProps {
  puzzle: DailyPuzzleData;
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  puzzle,
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [fen, setFen] = useState(puzzle.fen);
  const [step, setStep] = useState(0); // 0 = play Ne6+, 1 = play Nxd8
  const [selectedSq, setSelectedSq] = useState<Square | null>(null);
  const [statusMsg, setStatusMsg] = useState(
    alreadySolved
      ? 'Solved! Replay the 2-move knight fork whenever you like.'
      : 'White to move. Find the knight fork to win the rook!'
  );
  const [showHint, setShowHint] = useState(false);
  const [solvedNow, setSolvedNow] = useState(false);

  const game = useMemo(() => new Chess(fen), [fen]);
  const board = game.board();

  const legalTargets = useMemo(() => {
    if (!selectedSq) return new Set<Square>();
    const moves = game.moves({ square: selectedSq, verbose: true });
    return new Set(moves.map((m) => m.to as Square));
  }, [game, selectedSq]);

  const handleReset = () => {
    setFen(puzzle.fen);
    setStep(0);
    setSelectedSq(null);
    setShowHint(false);
    setSolvedNow(false);
    setStatusMsg('White to move. Find the knight fork to win the rook!');
  };

  const handleSquareClick = (sq: Square) => {
    if (solvedNow || game.turn() !== 'w') return;

    const piece = game.get(sq);
    if (selectedSq && legalTargets.has(sq)) {
      const nextGame = new Chess(fen);
      const move = nextGame.move({ from: selectedSq, to: sq, promotion: 'q' });
      if (!move) return;

      const expectedSan = puzzle.solutionMoves[step];
      if (move.san !== expectedSan) {
        soundEngine.playMove();
        setSelectedSq(null);
        setStatusMsg(`${move.san} is not the sharpest move — look for the fork!`);
        return;
      }

      if (move.captured) {
        soundEngine.playCapture();
      } else if (nextGame.inCheck()) {
        soundEngine.playCheck();
      } else {
        soundEngine.playMove();
      }

      setSelectedSq(null);

      if (step === 0) {
        setFen(nextGame.fen());
        setStep(1);
        setStatusMsg('1. Ne6+! Royal fork — Black must move the king.');
        // Black responds after 500ms
        setTimeout(() => {
          const replyGame = new Chess(nextGame.fen());
          const replyMoves = replyGame.moves({ verbose: true });
          const bestReply =
            replyMoves.find((m) => m.to === 'f6') ||
            replyMoves.find((m) => m.to === 'f7') ||
            replyMoves[0];
          if (bestReply) {
            replyGame.move(bestReply);
            soundEngine.playMove();
            setFen(replyGame.fen());
            setStatusMsg(`Black played ${bestReply.san}. Now capture the rook!`);
          }
        }, 500);
      } else {
        setFen(nextGame.fen());
        setSolvedNow(true);
        soundEngine.playVictory();
        setStatusMsg(
          alreadySolved
            ? 'Puzzle complete! 1. Ne6+ followed by 2. Nxd8 wins a full rook.'
            : `Solved! 1. Ne6+ ... 2. Nxd8 wins the rook. +${puzzle.rewardElo} Elo awarded!`
        );
        onSolve();
      }
      return;
    }

    if (piece && piece.color === 'w') {
      setSelectedSq(sq === selectedSq ? null : sq);
    } else {
      setSelectedSq(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-modal-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="puzzle-modal-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {puzzle.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {puzzle.rating} Rated · +{puzzle.rewardElo} Elo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle"
            className="w-10 h-10 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
          </button>
        </div>

        {/* Status Banner */}
        <div
          className={`px-gutter-md py-gutter-sm rounded-md border text-body-sm font-medium ${
            solvedNow
              ? 'bg-light-primary-container/20 dark:bg-dark-primary-container/20 border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
              : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
          }`}
        >
          {statusMsg}
        </div>

        {/* Interactive 8x8 Board */}
        <div className="w-full aspect-square rounded-lg overflow-hidden border-2 border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-8 grid-rows-8 shadow-xl select-none">
          {RANKS.map((rank, rIdx) =>
            FILES.map((file, cIdx) => {
              const sq = `${file}${rank}` as Square;
              const isDarkSq = (rIdx + cIdx) % 2 === 1;
              const piece = board[rIdx][cIdx];
              const isSelected = selectedSq === sq;
              const isTarget = legalTargets.has(sq);
              const isHintHighlight = showHint && ((step === 0 && (sq === 'd4' || sq === 'e6')) || (step === 1 && (sq === 'e6' || sq === 'd8')));

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => handleSquareClick(sq)}
                  aria-label={`Square ${sq}`}
                  className={`relative flex items-center justify-center cursor-pointer transition-colors duration-100 ${
                    isDarkSq ? 'bg-[#364A42]' : 'bg-[#DDD6C7]'
                  } ${isSelected ? 'ring-2 ring-inset ring-dark-primary bg-[#4EDEA3]/35' : ''} ${
                    isHintHighlight ? 'ring-2 ring-inset ring-dark-secondary' : ''
                  }`}
                >
                  {cIdx === 0 && (
                    <span
                      className={`absolute top-0.5 left-1 text-[10px] font-mono ${
                        isDarkSq ? 'text-[#DDD6C7]/75' : 'text-[#364A42]/75'
                      }`}
                    >
                      {rank}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className={`absolute bottom-0.5 right-1 text-[10px] font-mono ${
                        isDarkSq ? 'text-[#DDD6C7]/75' : 'text-[#364A42]/75'
                      }`}
                    >
                      {file}
                    </span>
                  )}
                  {piece && <ChessPieceSvg type={piece.type} color={piece.color} className="w-[82%] h-[82%] drop-shadow" />}
                  {isTarget && !piece && (
                    <span className="w-3 h-3 rounded-full bg-light-primary/70 dark:bg-dark-primary/80 pointer-events-none" />
                  )}
                  {isTarget && piece && (
                    <span className="absolute inset-1 rounded-full border-2 border-light-secondary dark:border-dark-secondary pointer-events-none" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {showHint && (
          <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
            Hint: {puzzle.hintText}
          </p>
        )}

        <div className="flex items-center justify-between gap-gutter-sm pt-1">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              {showHint ? 'Hide Hint' : 'Hint'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              Reset
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
          >
            {solvedNow ? 'Collect & Close' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
