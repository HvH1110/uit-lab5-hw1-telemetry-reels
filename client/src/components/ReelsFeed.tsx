import { useMemo, useState } from 'react';
import type { EvidenceReelDto } from '@lab5-hw1/shared';
import { ReelCard } from './ReelCard';

export interface ReelsFeedProps {
  reels: EvidenceReelDto[];
  endorsedIds: ReadonlySet<string>;
  onEndorse: (reelId: string) => void;
}

const PLAYER_FILTERS = ['All', 'Himass', 'TanVuu'] as const;

export function ReelsFeed({ reels, endorsedIds, onEndorse }: ReelsFeedProps) {
  const [selectedPlayer, setSelectedPlayer] =
    useState<(typeof PLAYER_FILTERS)[number]>('All');
  const [selectedStage, setSelectedStage] = useState<string>('All');

  const stages = useMemo(
    () => ['All', ...Array.from(new Set(reels.map((r) => r.stage)))],
    [reels]
  );

  // Pure derived filtering in render pass — zero secondary effects
  const visibleReels = useMemo(
    () =>
      reels.filter((r) => {
        const matchPlayer =
          selectedPlayer === 'All' || r.player === selectedPlayer;
        const matchStage =
          selectedStage === 'All' || r.stage === selectedStage;
        return matchPlayer && matchStage;
      }),
    [reels, selectedPlayer, selectedStage]
  );

  return (
    <div className="reels-layout">
      <nav className="filter-bar" aria-label="Filter telemetry reels">
        <div className="filter-group" role="group" aria-label="Filter by player">
          {PLAYER_FILTERS.map((player) => (
            <button
              key={player}
              type="button"
              className="filter-btn"
              aria-pressed={selectedPlayer === player}
              onClick={() => setSelectedPlayer(player)}
            >
              {player}
            </button>
          ))}
        </div>

        <div className="filter-group" role="group" aria-label="Filter by tournament stage">
          {stages.map((stage) => (
            <button
              key={stage}
              type="button"
              className="filter-btn"
              aria-pressed={selectedStage === stage}
              onClick={() => setSelectedStage(stage)}
            >
              {stage}
            </button>
          ))}
        </div>
      </nav>

      <section className="reels-feed" aria-label="60fps vertical telemetry reels">
        {visibleReels.length === 0 ? (
          <p className="empty-state">No telemetry reels match the current filter.</p>
        ) : (
          visibleReels.map((reel) => (
            <ReelCard
              key={reel._id}
              reel={reel}
              endorsed={endorsedIds.has(reel._id)}
              onEndorse={onEndorse}
            />
          ))
        )}
      </section>
    </div>
  );
}
