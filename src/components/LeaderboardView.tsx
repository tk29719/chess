import React, { useState } from 'react';
import type { LeaderboardEntry, OpponentInfo, PlayerProfile } from '../types/chess';
import { DISCOVERABLE_PLAYERS } from '../data/mockClubData';
import { Avatar } from './Avatar';
import { CountryFlag } from './ChessPieces';

interface LeaderboardViewProps {
  profile: PlayerProfile;
  leaderboard: LeaderboardEntry[];
  friends: OpponentInfo[];
  onBack: () => void;
  onChallengeOpponent: (opponent: OpponentInfo) => void;
  onAddFriend: (opponent: OpponentInfo) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  profile,
  leaderboard,
  friends,
  onBack,
  onChallengeOpponent,
  onAddFriend,
}) => {
  const [activeTab, setActiveTab] = useState<'global' | 'friends'>('global');
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMaster, setSelectedMaster] = useState<LeaderboardEntry | null>(null);

  const onlineFriendsCount = friends.filter((f) => f.isOnline).length;
  const friendIds = new Set(friends.map((f) => f.id));

  const candidatePlayers = DISCOVERABLE_PLAYERS.filter((p) => {
    const matches = p.username.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matches;
  });

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) return;
    const existing = DISCOVERABLE_PLAYERS.find(
      (p) => p.username.toLowerCase() === cleaned.toLowerCase()
    );
    if (existing) {
      onAddFriend(existing);
    } else {
      onAddFriend({
        id: `friend-${Date.now()}`,
        username: cleaned,
        elo: 1520,
        avatarUrl: DISCOVERABLE_PLAYERS[3].avatarUrl,
        country: 'US',
        statusText: 'Online now',
        isOnline: true,
      });
    }
    setSearchQuery('');
    setShowAddFriendModal(false);
    setActiveTab('friends');
  };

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
            Leaderboards
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAddFriendModal(true)}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest transition-colors duration-100 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary" aria-hidden="true">
            person_add
          </span>
          <span className="font-label text-label-md">Add Friend</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin lg:px-6 py-gutter-lg lg:py-8 flex flex-col gap-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-section lg:gap-8 items-start">
          {/* Left Standing & Tabs (Desktop 5 cols, Mobile top) */}
          <div className="lg:col-span-5 flex flex-col gap-section">
            {/* Segmented Tabs: Global / Friends */}
            <div
              role="tablist"
              aria-label="Leaderboard scope"
              className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'global'}
                onClick={() => setActiveTab('global')}
                className={`py-gutter-sm px-gutter-md rounded-md transition-colors duration-100 cursor-pointer whitespace-nowrap ${
                  activeTab === 'global'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="font-label text-label-lg">Global Top</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'friends'}
                onClick={() => setActiveTab('friends')}
                className={`py-gutter-sm px-gutter-md rounded-md transition-colors duration-100 cursor-pointer whitespace-nowrap ${
                  activeTab === 'friends'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="font-label text-label-lg">Friends ({friends.length})</span>
              </button>
            </div>

            {/* Your Current Standing Summary */}
            <section aria-label="Your standing">
              <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="flex flex-col items-center justify-center w-12 shrink-0">
                    <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums">
                      #{profile.globalRank}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Global
                    </span>
                  </div>
                  <Avatar
                    src={profile.avatarUrl}
                    alt={profile.username}
                    className="w-12 h-12 rounded-full border-2 border-light-primary dark:border-dark-primary shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {profile.username}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {profile.elo} Elo · {profile.topPercentile}
                    </p>
                  </div>
                </div>

                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container shrink-0"
                >
                  <span className="material-symbols-outlined text-label-md material-fill" aria-hidden="true">
                    trending_up
                  </span>
                  <span className="font-label text-label-md tabular-nums">+{profile.trendDelta}</span>
                </span>
              </article>
            </section>
          </div>

          {/* Right Panel (Desktop 7 cols, Mobile stacked) */}
          <div className="lg:col-span-7">
            {activeTab === 'global' ? (
              <section role="tabpanel" aria-label="Global Top" className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Blitz Masters
                  </h2>
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Season 14
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedMaster(entry)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedMaster(entry);
                        }
                      }}
                      className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-100 flex items-center justify-between gap-gutter-md cursor-pointer"
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <span
                          className={`font-mono text-mono-lg w-6 text-center tabular-nums shrink-0 ${
                            entry.rank === 1
                              ? 'text-light-secondary dark:text-dark-secondary'
                              : entry.rank === 2
                                ? 'text-light-on-surface dark:text-dark-on-surface'
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {entry.rank}
                        </span>
                        <Avatar
                          src={entry.avatarUrl}
                          alt={entry.username}
                          className="w-11 h-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-gutter-xs">
                            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {entry.username}
                            </h3>
                            <span
                              className={`font-label text-label-sm px-1.5 py-0.5 rounded-sm ${
                                entry.rank === 1
                                  ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                                  : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              }`}
                            >
                              {entry.title}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {entry.winRate}% Win Rate · {entry.streak} Streak
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                        {entry.elo}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <section role="tabpanel" aria-label="Friends" className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Club &amp; Friends
                  </h2>
                  <span className="font-label text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                    {onlineFriendsCount} Online
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  {friends.map((friend) => (
                    <div
                      key={friend.id}
                      className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-100 flex items-center justify-between gap-gutter-md"
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <Avatar
                          src={friend.avatarUrl}
                          alt={friend.username}
                          className="w-11 h-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-gutter-xs">
                            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {friend.username}
                            </h3>
                            <CountryFlag country={friend.country} />
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {friend.elo} Elo · {friend.statusText}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChallengeOpponent(friend)}
                        className="px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 active:scale-95 transition-transform duration-100 shrink-0 cursor-pointer"
                      >
                        <span className="font-label text-label-md whitespace-nowrap">Challenge</span>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Master Inspection Modal */}
      {selectedMaster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedMaster.username} details`}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-md">
                <Avatar src={selectedMaster.avatarUrl} alt={selectedMaster.username} className="w-12 h-12 rounded-full" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {selectedMaster.username}
                    </h2>
                    <CountryFlag country={selectedMaster.country} />
                  </div>
                  <p className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                    Rank #{selectedMaster.rank} · {selectedMaster.elo} Elo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMaster(null)}
                aria-label="Close player sheet"
                className="w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm py-2 border-y border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Win Rate
                </p>
                <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {selectedMaster.winRate}%
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Active Streak
                </p>
                <p className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                  {selectedMaster.streak} Wins
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  const opp: OpponentInfo = {
                    id: selectedMaster.id,
                    username: selectedMaster.username,
                    elo: selectedMaster.elo,
                    avatarUrl: selectedMaster.avatarUrl,
                    country: selectedMaster.country,
                    title: selectedMaster.title,
                    statusText: 'Online now',
                    isOnline: true,
                  };
                  onAddFriend(opp);
                  setSelectedMaster(null);
                  setActiveTab('friends');
                }}
                disabled={friendIds.has(selectedMaster.id)}
                className="py-2.5 px-3 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface disabled:opacity-50 cursor-pointer"
              >
                {friendIds.has(selectedMaster.id) ? 'In Friends' : 'Add Friend'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const opp: OpponentInfo = {
                    id: selectedMaster.id,
                    username: selectedMaster.username,
                    elo: selectedMaster.elo,
                    avatarUrl: selectedMaster.avatarUrl,
                    country: selectedMaster.country,
                    title: selectedMaster.title,
                    statusText: 'Online now',
                    isOnline: true,
                  };
                  setSelectedMaster(null);
                  onChallengeOpponent(opp);
                }}
                className="py-2.5 px-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
              >
                Challenge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Friend Modal */}
      {showAddFriendModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-friend-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 id="add-friend-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Add Club Friend
              </h2>
              <button
                type="button"
                onClick={() => setShowAddFriendModal(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            <form onSubmit={handleCustomAdd} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search username or invite handle..."
                className="flex-1 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-2 focus:outline-light-primary dark:focus:outline-dark-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer whitespace-nowrap"
              >
                Add
              </button>
            </form>

            <div className="flex flex-col gap-gutter-xs max-h-60 overflow-y-auto">
              {candidatePlayers.map((player) => {
                const alreadyFriend = friendIds.has(player.id);
                return (
                  <div
                    key={player.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <Avatar src={player.avatarUrl} alt={player.username} className="w-9 h-9 rounded-full shrink-0" />
                      <div className="min-w-0">
                        <p className="font-title text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                          {player.username}
                        </p>
                        <p className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {player.elo} Elo
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyFriend}
                      onClick={() => {
                        onAddFriend(player);
                        setShowAddFriendModal(false);
                        setActiveTab('friends');
                      }}
                      className="px-3 py-1.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm disabled:opacity-45 cursor-pointer"
                    >
                      {alreadyFriend ? 'Added' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
