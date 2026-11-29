import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import type {
  ActiveMatchConfig,
  AppScreen,
  MatchModeId,
  OngoingGame,
  OpponentInfo,
  PlayerProfile,
  RecentMatch,
} from './types/chess';
import {
  CLUB_FRIENDS,
  DAILY_PUZZLE,
  GLOBAL_LEADERBOARD,
  INITIAL_ONGOING_GAMES,
  INITIAL_PLAYER_PROFILE,
  INITIAL_RECENT_MATCHES,
} from './data/mockClubData';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { ActiveGameplayView } from './components/ActiveGameplayView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { PuzzleModal } from './components/PuzzleModal';

const START_FEN = new Chess().fen();

function createMatchFromMode(
  mode: MatchModeId,
  friends: OpponentInfo[],
  customMinutes = 5,
  customOpponent?: OpponentInfo
): ActiveMatchConfig {
  const defaultOpponent = customOpponent ?? friends[0];
  if (mode === 'blitz-3') {
    return {
      id: `match-${Date.now()}`,
      modeId: 'blitz-3',
      modeLabel: '3-min Blitz',
      category: 'Blitz',
      isLocalPassAndPlay: false,
      playerColor: 'w',
      opponent: friends[1] ?? defaultOpponent,
      initialFen: START_FEN,
      initialMoveHistory: [],
      initialPlayerSeconds: 3 * 60,
      initialOpponentSeconds: 3 * 60,
      incrementSeconds: 0,
      openingName: 'Standard Blitz',
    };
  }
  if (mode === 'rapid-10') {
    return {
      id: `match-${Date.now()}`,
      modeId: 'rapid-10',
      modeLabel: '10-min Rapid',
      category: 'Rapid',
      isLocalPassAndPlay: false,
      playerColor: 'w',
      opponent: defaultOpponent,
      initialFen: START_FEN,
      initialMoveHistory: [],
      initialPlayerSeconds: 10 * 60,
      initialOpponentSeconds: 10 * 60,
      incrementSeconds: 0,
      openingName: 'Standard Rapid',
    };
  }
  if (mode === 'pass-and-play') {
    return {
      id: `match-${Date.now()}`,
      modeId: 'pass-and-play',
      modeLabel: 'Pass & Play',
      category: 'Local',
      isLocalPassAndPlay: true,
      playerColor: 'w',
      opponent: {
        ...defaultOpponent,
        id: 'local-p2',
        username: 'Player 2',
      },
      initialFen: START_FEN,
      initialMoveHistory: [],
      initialPlayerSeconds: 10 * 60,
      initialOpponentSeconds: 10 * 60,
      incrementSeconds: 0,
      openingName: 'Over the Board',
    };
  }

  return {
    id: `match-${Date.now()}`,
    modeId: 'custom',
    modeLabel: `${customMinutes}-min Friendly`,
    category: customMinutes <= 5 ? 'Blitz' : 'Rapid',
    isLocalPassAndPlay: false,
    playerColor: 'w',
    opponent: defaultOpponent,
    initialFen: START_FEN,
    initialMoveHistory: [],
    initialPlayerSeconds: customMinutes * 60,
    initialOpponentSeconds: customMinutes * 60,
    incrementSeconds: 0,
    openingName: 'Friendly Match',
  };
}

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [isDark, setIsDark] = useState<boolean>(true);

  const [profile, setProfile] = useState<PlayerProfile>(INITIAL_PLAYER_PROFILE);
  const [ongoingGames, setOngoingGames] = useState<OngoingGame[]>(INITIAL_ONGOING_GAMES);
  const [friends, setFriends] = useState<OpponentInfo[]>(CLUB_FRIENDS);
  const [recentMatches, setRecentMatches] = useState<RecentMatch[]>(INITIAL_RECENT_MATCHES);
  const [puzzleSolved, setPuzzleSolved] = useState<boolean>(false);
  const [showPuzzleModal, setShowPuzzleModal] = useState<boolean>(false);

  const [activeMatch, setActiveMatch] = useState<ActiveMatchConfig>(() => ({
    id: 'initial-elena-match',
    modeId: 'rapid-10',
    modeLabel: 'Daily Match',
    category: 'Rapid',
    isLocalPassAndPlay: false,
    playerColor: 'w',
    opponent: INITIAL_ONGOING_GAMES[0].opponent,
    initialFen: INITIAL_ONGOING_GAMES[0].fen,
    initialMoveHistory: INITIAL_ONGOING_GAMES[0].recentMoves,
    initialPlayerSeconds: INITIAL_ONGOING_GAMES[0].playerClockSeconds,
    initialOpponentSeconds: INITIAL_ONGOING_GAMES[0].opponentClockSeconds,
    incrementSeconds: 0,
    openingName: INITIAL_ONGOING_GAMES[0].opening,
    ongoingGameId: INITIAL_ONGOING_GAMES[0].id,
  }));

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleStartMode = (
    mode: MatchModeId,
    customMinutes?: number,
    customOpponent?: OpponentInfo
  ) => {
    const nextMatch = createMatchFromMode(mode, friends, customMinutes, customOpponent);
    setActiveMatch(nextMatch);
    setActiveScreen('play');
  };

  const handleResumeOngoingGame = (game: OngoingGame) => {
    setActiveMatch({
      id: `resume-${game.id}-${Date.now()}`,
      modeId: 'rapid-10',
      modeLabel: game.timeControlLabel,
      category: 'Rapid',
      isLocalPassAndPlay: false,
      playerColor: 'w',
      opponent: game.opponent,
      initialFen: game.fen,
      initialMoveHistory: game.recentMoves,
      initialPlayerSeconds: game.playerClockSeconds,
      initialOpponentSeconds: game.opponentClockSeconds,
      incrementSeconds: 0,
      openingName: game.opening,
      ongoingGameId: game.id,
    });
    setActiveScreen('play');
  };

  const handleChallengeOpponent = (opponent: OpponentInfo) => {
    const nextMatch = createMatchFromMode('blitz-3', friends, 3, opponent);
    setActiveMatch({
      ...nextMatch,
      opponent,
      modeLabel: '3-min Blitz',
      openingName: `vs. ${opponent.username}`,
    });
    setActiveScreen('play');
  };

  const handleAddFriend = (newFriend: OpponentInfo) => {
    setFriends((prev) => {
      if (prev.some((f) => f.id === newFriend.id || f.username === newFriend.username)) {
        return prev;
      }
      return [newFriend, ...prev];
    });
  };

  const handleSolvePuzzle = () => {
    if (!puzzleSolved) {
      setPuzzleSolved(true);
      setProfile((prev) => {
        const nextElo = prev.elo + DAILY_PUZZLE.rewardElo;
        return {
          ...prev,
          elo: nextElo,
          peakElo: Math.max(prev.peakElo, nextElo),
          ratings: {
            ...prev.ratings,
            Puzzles: prev.ratings.Puzzles + DAILY_PUZZLE.rewardElo,
          },
        };
      });
    }
  };

  const handleMatchFinished = (res: {
    outcome: 'Win' | 'Draw' | 'Loss';
    eloDelta: number;
    movesCount: number;
    pgnMoves: string[];
    finalFen: string;
    reason: string;
  }) => {
    if (activeMatch.ongoingGameId) {
      setOngoingGames((prev) => prev.filter((g) => g.id !== activeMatch.ongoingGameId));
    }

    if (activeMatch.isLocalPassAndPlay) return;

    const ratingCategory = activeMatch.category === 'Blitz' ? 'Blitz' : 'Rapid';

    setProfile((prev) => {
      const nextElo = Math.max(800, prev.elo + res.eloDelta);
      const nextStreak = res.outcome === 'Win' ? prev.streak + 1 : res.outcome === 'Loss' ? 0 : prev.streak;
      return {
        ...prev,
        elo: nextElo,
        peakElo: Math.max(prev.peakElo, nextElo),
        streak: nextStreak,
        trendDelta: prev.trendDelta + res.eloDelta,
        ratings: {
          ...prev.ratings,
          [ratingCategory]: Math.max(800, prev.ratings[ratingCategory] + res.eloDelta),
        },
        record: {
          wins: prev.record.wins + (res.outcome === 'Win' ? 1 : 0),
          draws: prev.record.draws + (res.outcome === 'Draw' ? 1 : 0),
          losses: prev.record.losses + (res.outcome === 'Loss' ? 1 : 0),
        },
      };
    });

    const newMatchRecord: RecentMatch = {
      id: `recent-${Date.now()}`,
      opponentUsername: activeMatch.opponent.username,
      opponentAvatarUrl: activeMatch.opponent.avatarUrl,
      modeLabel: activeMatch.modeLabel,
      category: ratingCategory,
      movesCount: res.movesCount,
      result: res.outcome,
      eloDelta: res.eloDelta,
      accuracy: res.outcome === 'Win' ? 93.2 : res.outcome === 'Draw' ? 88.5 : 84.1,
      pgnMoves: res.pgnMoves.length > 0 ? res.pgnMoves : ['1. e4 e5'],
      finalFen: res.finalFen,
      timestamp: 'Just now',
    };

    setRecentMatches((prev) => [newMatchRecord, ...prev]);
  };

  const handleRematch = () => {
    const nextMatch = createMatchFromMode(
      activeMatch.modeId,
      friends,
      Math.max(3, Math.round(activeMatch.initialPlayerSeconds / 60)),
      activeMatch.opponent
    );
    setActiveMatch(nextMatch);
  };

  const handleRematchByUsername = (username: string) => {
    const found = friends.find((f) => f.username === username) ?? friends[0];
    handleChallengeOpponent(found);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <TopNav
        activeScreen={activeScreen}
        onNavigate={setActiveScreen}
        onQuickBlitz={() => handleStartMode('blitz-3')}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {activeScreen === 'home' && (
        <HomeView
          profile={profile}
          ongoingGames={ongoingGames}
          friends={friends}
          puzzle={DAILY_PUZZLE}
          puzzleSolved={puzzleSolved}
          onNavigate={setActiveScreen}
          onStartMode={handleStartMode}
          onResumeGame={handleResumeOngoingGame}
          onOpenPuzzle={() => setShowPuzzleModal(true)}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
        />
      )}

      {activeScreen === 'play' && (
        <ActiveGameplayView
          match={activeMatch}
          profile={profile}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onExitHome={() => setActiveScreen('home')}
          onMatchFinished={handleMatchFinished}
          onRematch={handleRematch}
        />
      )}

      {activeScreen === 'leaderboard' && (
        <LeaderboardView
          profile={profile}
          leaderboard={GLOBAL_LEADERBOARD}
          friends={friends}
          onBack={() => setActiveScreen('home')}
          onChallengeOpponent={handleChallengeOpponent}
          onAddFriend={handleAddFriend}
        />
      )}

      {activeScreen === 'profile' && (
        <ProfileView
          profile={profile}
          recentMatches={recentMatches}
          onBack={() => setActiveScreen('home')}
          onRematchOpponent={handleRematchByUsername}
        />
      )}

      {showPuzzleModal && (
        <PuzzleModal
          puzzle={DAILY_PUZZLE}
          alreadySolved={puzzleSolved}
          onSolve={handleSolvePuzzle}
          onClose={() => setShowPuzzleModal(false)}
        />
      )}
    </div>
  );
}
