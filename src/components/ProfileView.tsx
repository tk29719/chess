import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import type { PlayerProfile, RatingCategory, RecentMatch } from '../types/chess';
import { Avatar } from './Avatar';
import { ChessPieceSvg } from './ChessPieces';

interface ProfileViewProps {
  profile: PlayerProfile;
  recentMatches: RecentMatch[];
  onBack: () => void;
  onRematchOpponent: (username: string) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  recentMatches,
  onBack,
  onRematchOpponent,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<RatingCategory>('Blitz');
  const [reviewMatch, setReviewMatch] = useState<RecentMatch | null>(null);

  const totalGames = profile.record.wins + profile.record.draws + profile.record.losses;
  const winPct = Math.round((profile.record.wins / totalGames) * 100);
  const drawPct = Math.round((profile.record.draws / totalGames) * 100);
  const lossPct = Math.max(0, 100 - winPct - drawPct);

  const filteredMatches = useMemo(() => {
    if (selectedCategory === 'Puzzles') return recentMatches;
    const catMatches = recentMatches.filter((m) => m.category === selectedCategory);
    return catMatches.length > 0 ? catMatches : recentMatches;
  }, [recentMatches, selectedCategory]);

  const reviewBoard = useMemo(() => {
    if (!reviewMatch) return null;
    try {
      return new Chess(reviewMatch.finalFen).board();
    } catch {
      return new Chess().board();
    }
  }, [reviewMatch]);

  return (
    <div className="min-h-screen lg:min-h-[calc(100vh-4rem)] flex flex-col max-w-md lg:max-w-5xl mx-auto bg-light-surface dark:bg-dark-surface pb-20 lg:pb-10">
      {/* Header */}
      <header className="sticky top-0 lg:static z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin lg:px-6 py-gutter-md lg:py-5 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Home"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest transition-colors duration-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>
          </button>
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Player Profile
          </h1>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container"
        >
          <span className="material-symbols-outlined text-label-md material-fill" aria-hidden="true">
            local_fire_department
          </span>
          <span className="font-label text-label-md tabular-nums whitespace-nowrap">
            {profile.streak} Streak
          </span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin lg:px-6 py-gutter-lg lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-section lg:gap-8 items-start">
        {/* Left Column: Identity + Ratings + Match Record */}
        <div className="lg:col-span-7 flex flex-col gap-section">
          {/* Player Identity Summary Card */}
          <section aria-label="Player identity">
            <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <Avatar
                  src={profile.avatarUrl}
                  alt={profile.username}
                  className="w-12 h-12 rounded-full border-2 border-light-primary dark:border-dark-primary shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
                    {profile.username}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {profile.tierClass} · {profile.joinedDate}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0">
                <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums">
                  {profile.elo}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Peak {profile.peakElo}
                </span>
              </div>
            </article>
          </section>

          {/* Ratings by Time Control (3-col Grid) */}
          <section aria-labelledby="ratings-heading" className="flex flex-col gap-gutter-md">
            <h2 id="ratings-heading" className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Ratings
            </h2>

            <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
              {([
                { key: 'Blitz' as RatingCategory, icon: 'bolt', colorClass: 'text-light-primary dark:text-dark-primary' },
                { key: 'Rapid' as RatingCategory, icon: 'timer', colorClass: 'text-light-primary dark:text-dark-primary' },
                { key: 'Puzzles' as RatingCategory, icon: 'extension', colorClass: 'text-light-secondary dark:text-dark-secondary' },
              ]).map((item) => {
                const isActive = selectedCategory === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSelectedCategory(item.key)}
                    className={`h-full text-left p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border transition-colors duration-100 flex flex-col gap-gutter-xs cursor-pointer ${
                      isActive
                        ? 'border-light-primary dark:border-dark-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-title-lg material-fill ${item.colorClass}`} aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.key}
                    </span>
                    <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {profile.ratings[item.key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Win / Draw / Loss Performance */}
          <section aria-labelledby="performance-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="performance-heading" className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Match Record
              </h2>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {totalGames} Games
              </span>
            </div>

            <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
              {/* Segmented Bar */}
              <div className="w-full h-3 rounded-full overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high flex">
                <div className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-300" style={{ width: `${winPct}%` }} />
                <div className="h-full bg-light-secondary dark:bg-dark-secondary transition-all duration-300" style={{ width: `${drawPct}%` }} />
                <div className="h-full bg-light-tertiary dark:bg-dark-tertiary transition-all duration-300" style={{ width: `${lossPct}%` }} />
              </div>

              <div className="grid grid-cols-3 gap-gutter-sm">
                <div>
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                    {profile.record.wins} W
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {winPct}% Wins
                  </p>
                </div>
                <div>
                  <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                    {profile.record.draws} D
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {drawPct}% Draws
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-mono-md text-light-tertiary dark:text-dark-tertiary tabular-nums">
                    {profile.record.losses} L
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {lossPct}% Losses
                  </p>
                </div>
              </div>
            </article>
          </section>
        </div>

        {/* Right Column: Recent Matches */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <section aria-labelledby="history-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="history-heading" className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Recent Matches
              </h2>
              <span className="font-label text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                {profile.accuracy}% Accuracy
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {filteredMatches.map((matchItem) => (
                <div
                  key={matchItem.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setReviewMatch(matchItem)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setReviewMatch(matchItem);
                    }
                  }}
                  className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-100 flex items-center justify-between gap-gutter-md cursor-pointer"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <Avatar
                      src={matchItem.opponentAvatarUrl}
                      alt={matchItem.opponentUsername}
                      className="w-11 h-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        vs. {matchItem.opponentUsername}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {matchItem.modeLabel} · {matchItem.movesCount} moves
                      </p>
                    </div>
                  </div>
                  <span
                    role="status"
                    className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full shrink-0 ${
                      matchItem.result === 'Win'
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : matchItem.result === 'Draw'
                          ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                          : 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                    }`}
                  >
                    <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
                      {matchItem.result} {matchItem.eloDelta >= 0 ? `+${matchItem.eloDelta}` : matchItem.eloDelta}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Match Review Modal */}
      {reviewMatch && reviewBoard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Review match vs ${reviewMatch.opponentUsername}`}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  vs. {reviewMatch.opponentUsername}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {reviewMatch.modeLabel} · {reviewMatch.accuracy}% Accuracy · {reviewMatch.timestamp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewMatch(null)}
                aria-label="Close match review"
                className="w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            {/* Final Board Snapshot */}
            <div className="w-56 h-56 mx-auto rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-8 grid-rows-8">
              {RANKS.map((_, rIdx) =>
                FILES.map((_, cIdx) => {
                  const isDarkSq = (rIdx + cIdx) % 2 === 1;
                  const piece = reviewBoard[rIdx][cIdx];
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`flex items-center justify-center ${
                        isDarkSq ? 'bg-[#364A42]' : 'bg-[#DFD7C8]'
                      }`}
                    >
                      {piece && <ChessPieceSvg type={piece.type} color={piece.color} className="w-[82%] h-[82%]" />}
                    </div>
                  );
                })
              )}
            </div>

            {/* Move Log */}
            <div className="p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant max-h-28 overflow-y-auto flex flex-wrap gap-x-3 gap-y-1">
              {reviewMatch.pgnMoves.map((mv, idx) => (
                <span key={`${mv}-${idx}`} className="font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {mv}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewMatch(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const name = reviewMatch.opponentUsername;
                  setReviewMatch(null);
                  onRematchOpponent(name);
                }}
                className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
              >
                Rematch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
