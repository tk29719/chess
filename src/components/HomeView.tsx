import React, { useState } from 'react';
import type {
  AppScreen,
  DailyPuzzleData,
  MatchModeId,
  OngoingGame,
  OpponentInfo,
  PlayerProfile,
} from '../types/chess';
import { Avatar } from './Avatar';
import { MiniPieceIcon } from './ChessPieces';

interface HomeViewProps {
  profile: PlayerProfile;
  ongoingGames: OngoingGame[];
  friends: OpponentInfo[];
  puzzle: DailyPuzzleData;
  puzzleSolved: boolean;
  onNavigate: (screen: AppScreen) => void;
  onStartMode: (mode: MatchModeId, customMinutes?: number, customOpponent?: OpponentInfo) => void;
  onResumeGame: (game: OngoingGame) => void;
  onOpenPuzzle: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  ongoingGames,
  friends,
  puzzle,
  puzzleSolved,
  onNavigate,
  onStartMode,
  onResumeGame,
  onOpenPuzzle,
  isDark,
  onToggleTheme,
}) => {
  const [selectedMode, setSelectedMode] = useState<MatchModeId>('blitz-3');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customMinutes, setCustomMinutes] = useState<number>(5);
  const [customOpponentId, setCustomOpponentId] = useState<string>(friends[0]?.id ?? 'elena-gm');

  const yourTurnCount = ongoingGames.filter((g) => g.isYourTurn).length;

  const handleModeClick = (mode: MatchModeId) => {
    setSelectedMode(mode);
    if (mode === 'custom') {
      setShowCustomModal(true);
      return;
    }
    onStartMode(mode);
  };

  const handleStartCustom = () => {
    const opp = friends.find((f) => f.id === customOpponentId) ?? friends[0];
    setShowCustomModal(false);
    onStartMode('custom', customMinutes, opp);
  };

  return (
    <div className="min-h-screen lg:min-h-[calc(100vh-4rem)] flex flex-col max-w-md lg:max-w-6xl mx-auto bg-light-surface dark:bg-dark-surface pb-20 lg:pb-10">
      {/* Mobile Compact Header Utility Row */}
      <div className="lg:hidden px-page-margin pt-gutter-md flex items-center justify-between">
        <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tracking-tight">
          Kingline
        </span>
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('leaderboard')}
            aria-label="Open Leaderboards"
            className="w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-primary dark:text-dark-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              leaderboard
            </span>
          </button>
        </div>
      </div>

      <main className="flex-1 px-page-margin lg:px-6 py-gutter-lg lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-section lg:gap-8 items-start">
        {/* Left Column (Mobile full stack, Desktop 7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-section">
          {/* Top Profile Card */}
          <section aria-label="Player profile">
            <article
              onClick={() => onNavigate('profile')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate('profile');
                }
              }}
              className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-100 flex items-center justify-between gap-gutter-md cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high border-2 border-light-primary dark:border-dark-primary shrink-0">
                  <Avatar src={profile.avatarUrl} alt={profile.username} className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <h1 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
                    {profile.username}
                  </h1>
                  <div className="flex items-baseline gap-gutter-xs mt-0.5">
                    <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums">
                      {profile.elo}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Elo
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-gutter-xs shrink-0">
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
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {profile.tierClass} · Peak {profile.peakElo}
                </span>
              </div>
            </article>
          </section>

          {/* Game Modes Grid */}
          <section aria-labelledby="modes-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="modes-heading" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Play a Match
              </h2>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                14,280 online
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md items-stretch">
              {/* 3-min Blitz */}
              <button
                type="button"
                onClick={() => handleModeClick('blitz-3')}
                className={`h-full text-left p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border transition-all duration-100 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high active:scale-[0.98] flex flex-col justify-between gap-gutter-md cursor-pointer ${
                  selectedMode === 'blitz-3'
                    ? 'border-light-primary dark:border-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="w-10 h-10 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center text-light-primary dark:text-dark-primary">
                  <span className="material-symbols-outlined text-headline-md material-fill" aria-hidden="true">
                    bolt
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    3-min Blitz
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                    3 + 0 · Rated
                  </p>
                </div>
              </button>

              {/* 10-min Rapid */}
              <button
                type="button"
                onClick={() => handleModeClick('rapid-10')}
                className={`h-full text-left p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border transition-all duration-100 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high active:scale-[0.98] flex flex-col justify-between gap-gutter-md cursor-pointer ${
                  selectedMode === 'rapid-10'
                    ? 'border-light-primary dark:border-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="w-10 h-10 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center text-light-primary dark:text-dark-primary">
                  <span className="material-symbols-outlined text-headline-md material-fill" aria-hidden="true">
                    timer
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    10-min Rapid
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                    10 + 0 · Rated
                  </p>
                </div>
              </button>

              {/* Pass & Play */}
              <button
                type="button"
                onClick={() => handleModeClick('pass-and-play')}
                className={`h-full text-left p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border transition-all duration-100 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high active:scale-[0.98] flex flex-col justify-between gap-gutter-md cursor-pointer ${
                  selectedMode === 'pass-and-play'
                    ? 'border-light-primary dark:border-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="w-10 h-10 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center text-light-secondary dark:text-dark-secondary">
                  <span className="material-symbols-outlined text-headline-md material-fill" aria-hidden="true">
                    group
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Pass &amp; Play
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    Over the board
                  </p>
                </div>
              </button>

              {/* Custom Friendly Match */}
              <button
                type="button"
                onClick={() => handleModeClick('custom')}
                className={`h-full text-left p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border transition-all duration-100 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high active:scale-[0.98] flex flex-col justify-between gap-gutter-md cursor-pointer ${
                  selectedMode === 'custom'
                    ? 'border-light-primary dark:border-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="w-10 h-10 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center text-light-on-surface dark:text-dark-on-surface">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    tune
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Custom Friendly Match
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    Invite a friend
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Daily Tactical Puzzle Banner */}
          <section aria-labelledby="puzzle-heading">
            <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <div className="flex items-center gap-gutter-sm flex-wrap">
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container"
                    >
                      <span className="material-symbols-outlined text-label-md material-fill" aria-hidden="true">
                        extension
                      </span>
                      <span className="font-label text-label-md tabular-nums whitespace-nowrap">
                        {puzzleSolved ? `Claimed +${puzzle.rewardElo}` : `+${puzzle.rewardElo} Elo`}
                      </span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      White to move
                    </span>
                  </div>
                  <h2 id="puzzle-heading" className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                    {puzzle.title}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {puzzleSolved ? puzzle.solvedText : puzzle.subtitle}
                  </p>
                </div>

                {/* Mini 4x4 Tactical Board Preview */}
                <div
                  aria-hidden="true"
                  className="w-20 h-20 rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-4 grid-rows-4 shrink-0"
                >
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest flex items-center justify-center">
                    <MiniPieceIcon type="r" className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                  </div>
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low" />
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-center">
                    <MiniPieceIcon type="k" className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                  </div>
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low" />
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low" />
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-center">
                    <MiniPieceIcon type="n" className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" />
                  </div>
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low" />
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low" />
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low" />
                  <div className="bg-light-surface-container-highest dark:bg-dark-surface-container-highest" />
                </div>
              </div>

              <footer className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {puzzle.rating} Rated · {puzzle.solveRate}% solve rate
                </span>
                <button
                  type="button"
                  onClick={onOpenPuzzle}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-95 transition-transform duration-100 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <span className="font-label text-label-lg">
                    {puzzleSolved ? 'Review Board' : 'Solve Puzzle'}
                  </span>
                </button>
              </footer>
            </article>
          </section>
        </div>

        {/* Right Column (Mobile below puzzle, Desktop 5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-section">
          {/* Ongoing Daily Games */}
          <section aria-labelledby="daily-games-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="daily-games-heading" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Ongoing Daily Games
              </h2>
              <span className="font-label text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                {yourTurnCount} Your Turn
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {ongoingGames.map((game) => (
                <div
                  key={game.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onResumeGame(game)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onResumeGame(game);
                    }
                  }}
                  className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-100 flex items-center justify-between gap-gutter-md cursor-pointer"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="relative shrink-0">
                      <Avatar
                        src={game.opponent.avatarUrl}
                        alt={game.opponent.username}
                        className="w-11 h-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant"
                      />
                      {game.isYourTurn && (
                        <span
                          aria-label="Your turn"
                          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-light-primary dark:bg-dark-primary border-2 border-light-surface-container dark:border-dark-surface-container"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {game.opponent.username}
                        </h3>
                        <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {game.opponent.elo}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                        Move {game.moveNumber} · {game.opening}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-gutter-xs shrink-0">
                    {game.isYourTurn ? (
                      <span
                        role="status"
                        className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
                      >
                        <span className="font-label text-label-sm whitespace-nowrap">Your Turn</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          schedule
                        </span>
                        <span className="font-label text-label-sm whitespace-nowrap">Waiting</span>
                      </span>
                    )}
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {game.timeLeftLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Desktop Quick Club Shortcuts */}
          <section className="hidden lg:flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Club Standings
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                View Leaderboards
              </button>
            </div>
            <div className="flex items-center justify-between py-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums">
                  #{profile.globalRank}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Global · {profile.topPercentile}
                </span>
              </div>
              <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                +{profile.trendDelta} this week
              </span>
            </div>
          </section>
        </div>
      </main>

      {/* Custom Friendly Match Setup Modal */}
      {showCustomModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-match-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 id="custom-match-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Custom Friendly Match
              </h2>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Select Opponent
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {friends.slice(0, 4).map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => setCustomOpponentId(friend.id)}
                    className={`p-gutter-sm rounded-md border flex items-center gap-gutter-sm text-left transition-colors cursor-pointer ${
                      customOpponentId === friend.id
                        ? 'border-light-primary dark:border-dark-primary bg-light-surface-container-high dark:bg-dark-surface-container-high'
                        : 'border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    <Avatar src={friend.avatarUrl} alt={friend.username} className="w-8 h-8 rounded-full shrink-0" />
                    <div className="min-w-0">
                      <p className="font-title text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                        {friend.username}
                      </p>
                      <p className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {friend.elo}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Clock (Minutes)
              </span>
              <div className="grid grid-cols-4 gap-gutter-sm">
                {[3, 5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setCustomMinutes(mins)}
                    className={`py-2 rounded-md border font-mono text-mono-md tabular-nums cursor-pointer ${
                      customMinutes === mins
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartCustom}
                className="px-5 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
              >
                Start Match
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
