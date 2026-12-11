import { useEffect, useRef, useState } from 'react';
import type { EvidenceReelDto } from '@lab5-hw1/shared';
import { RecoilTelemetryHud } from './RecoilTelemetryHud';

export interface ReelCardProps {
  reel: EvidenceReelDto;
  endorsed: boolean;
  onEndorse: (reelId: string) => void;
}

export function ReelCard({ reel, endorsed, onEndorse }: ReelCardProps) {
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          const playPromise = videoRef.current?.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise
              .then(() => setIsPlaying(true))
              .catch(() => {
                setMuted(true);
                setIsPlaying(false);
              });
          } else {
            setIsPlaying(true);
          }
        } else {
          videoRef.current?.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setMuted(true));
      } else {
        setIsPlaying(true);
      }
    }
  };

  return (
    <article ref={containerRef} className="reel-card">
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        loop
        playsInline
        muted={muted}
        aria-label={reel.title}
      />

      <div className="reel-overlay">
        <header className="reel-meta">
          <span className="player-tag">#{reel.player}</span>
          <span className="stage-tag">{reel.stage}</span>
          <h2>{reel.title}</h2>
          <p className="ban-timeline">
            Ban Log Ref: <time dateTime={reel.banTimestamp}>Sept 23, 2026</time>
          </p>
        </header>

        <RecoilTelemetryHud
          telemetry={{
            fps: reel.fps,
            verticalRecoilDeg: reel.verticalRecoilDeg,
            syncOffsetMs: reel.syncOffsetMs,
          }}
          zone={reel.zone}
        />

        <div className="ticker-viewport" aria-label="Telemetry status marquee">
          <div className="ticker-track">
            <span>
              #JusticeForHimassTanVuu · {reel.player} · {reel.fps.toFixed(1)}fps ·{' '}
              {reel.verticalRecoilDeg.toFixed(1)}° recoil · {reel.syncOffsetMs}ms sync ·{' '}
            </span>
            <span aria-hidden="true">
              #JusticeForHimassTanVuu · {reel.player} · {reel.fps.toFixed(1)}fps ·{' '}
              {reel.verticalRecoilDeg.toFixed(1)}° recoil · {reel.syncOffsetMs}ms sync ·{' '}
            </span>
          </div>
        </div>

        <footer className="reel-actions">
          <button
            type="button"
            className="reel-btn"
            aria-pressed={isPlaying}
            aria-label={`Toggle reel playback for ${reel.title}`}
            onClick={togglePlayback}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            className="reel-btn"
            aria-pressed={muted}
            aria-label={`Toggle audio mute for ${reel.title}`}
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? 'Unmute' : 'Mute'}
          </button>

          <button
            type="button"
            className="reel-btn reel-btn--primary"
            aria-pressed={endorsed}
            aria-label={`Endorse appeal for ${reel.title}`}
            onClick={() => onEndorse(reel._id)}
          >
            {endorsed ? 'Endorsed' : 'Endorse'} ({reel.endorsements})
          </button>
        </footer>
      </div>
    </article>
  );
}
