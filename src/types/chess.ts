export type AppScreen = 'home' | 'play' | 'leaderboard' | 'profile';

export type MatchModeId = 'blitz-3' | 'rapid-10' | 'pass-and-play' | 'custom';

export type CountryCode = 'UA' | 'US' | 'JP' | 'NO' | 'DE';

export type RatingCategory = 'Blitz' | 'Rapid' | 'Puzzles';

export interface PlayerProfile {
  username: string;
  avatarUrl: string;
  elo: number;
  peakElo: number;
  streak: number;
  tierClass: string;
  joinedDate: string;
  globalRank: number;
  topPercentile: string;
  trendDelta: number;
  country: CountryCode;
  ratings: {
    Blitz: number;
    Rapid: number;
    Puzzles: number;
  };
  record: {
    wins: number;
    draws: number;
    losses: number;
  };
  accuracy: number;
}

export interface OpponentInfo {
  id: string;
  username: string;
  elo: number;
  avatarUrl: string;
  country: CountryCode;
  title?: 'GM' | 'IM' | 'FM';
  statusText: string;
  isOnline: boolean;
}

export interface OngoingGame {
  id: string;
  opponent: OpponentInfo;
  moveNumber: number;
  opening: string;
  isYourTurn: boolean;
  timeLeftLabel: string;
  fen: string;
  recentMoves: string[];
  playerClockSeconds: number;
  opponentClockSeconds: number;
  timeControlLabel: string;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  username: string;
  title: 'GM' | 'IM' | 'FM';
  elo: number;
  winRate: number;
  streak: number;
  avatarUrl: string;
  country: CountryCode;
}

export interface RecentMatch {
  id: string;
  opponentUsername: string;
  opponentAvatarUrl: string;
  modeLabel: string;
  category: 'Blitz' | 'Rapid';
  movesCount: number;
  result: 'Win' | 'Draw' | 'Loss';
  eloDelta: number;
  accuracy: number;
  pgnMoves: string[];
  finalFen: string;
  timestamp: string;
}

export interface ActiveMatchConfig {
  id: string;
  modeId: MatchModeId;
  modeLabel: string;
  category: 'Blitz' | 'Rapid' | 'Local';
  isLocalPassAndPlay: boolean;
  playerColor: 'w' | 'b';
  opponent: OpponentInfo;
  initialFen: string;
  initialMoveHistory: string[];
  initialPlayerSeconds: number;
  initialOpponentSeconds: number;
  incrementSeconds: number;
  openingName: string;
  ongoingGameId?: string;
}

export interface DailyPuzzleData {
  id: string;
  title: string;
  subtitle: string;
  solvedText: string;
  rating: number;
  solveRate: number;
  rewardElo: number;
  fen: string;
  solutionMoves: string[];
  hintText: string;
}
