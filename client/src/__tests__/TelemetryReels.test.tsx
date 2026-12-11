import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EvidenceReelDto } from '@lab5-hw1/shared';
import { RecoilTelemetryHud } from '../components/RecoilTelemetryHud';
import { ReelCard } from '../components/ReelCard';
import { ReelsFeed } from '../components/ReelsFeed';

const SAMPLE_REELS: EvidenceReelDto[] = [
  {
    _id: 'reel-1',
    title: 'Himass 60fps Handcam Round 7',
    player: 'Himass',
    stage: 'PGS Finals',
    banTimestamp: '2026-09-23T14:00:00.000Z',
    videoUrl: 'https://cdn.example.com/himass.mp4',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    zone: 'SEA',
    endorsements: 100,
    createdAt: '2026-09-24T08:00:00.000Z',
  },
  {
    _id: 'reel-2',
    title: 'TanVuu Scrim Recoil Telemetry',
    player: 'TanVuu',
    stage: 'Qualifier',
    banTimestamp: '2026-09-23T14:00:00.000Z',
    videoUrl: 'https://cdn.example.com/tanvuu.mp4',
    fps: 56.5,
    verticalRecoilDeg: 14.8,
    syncOffsetMs: 4,
    zone: 'KR',
    endorsements: 85,
    createdAt: '2026-09-24T07:00:00.000Z',
  },
];

let ioCallback: IntersectionObserverCallback | null = null;
const disconnectMock = vi.fn();
const observeMock = vi.fn();

beforeEach(() => {
  ioCallback = null;
  disconnectMock.mockClear();
  observeMock.mockClear();

  class MockIntersectionObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '0px';
    readonly thresholds = [0.75];
    constructor(cb: IntersectionObserverCallback) {
      ioCallback = cb;
    }
    observe = observeMock;
    unobserve = vi.fn();
    disconnect = disconnectMock;
    takeRecords = () => [];
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Lab 5 HW1 — RecoilTelemetryHud, IntersectionObserver ReelCard & Derived Filtering', () => {
  it('renders NOMINAL, MARGINAL, and DESYNC badges with derived zone variance', () => {
    const { rerender } = render(
      <RecoilTelemetryHud
        telemetry={{ fps: 60.0, verticalRecoilDeg: 14.2, syncOffsetMs: 0 }}
        zone="SEA"
      />
    );
    expect(screen.getByText('NOMINAL')).toBeInTheDocument();

    rerender(
      <RecoilTelemetryHud
        telemetry={{ fps: 57.0, verticalRecoilDeg: 14.2, syncOffsetMs: 3 }}
        zone="KR"
      />
    );
    expect(screen.getByText('MARGINAL')).toBeInTheDocument();

    rerender(
      <RecoilTelemetryHud
        telemetry={{ fps: 51.0, verticalRecoilDeg: 14.2, syncOffsetMs: 18 }}
        zone="EU"
      />
    );
    expect(screen.getByText('DESYNC')).toBeInTheDocument();
  });

  it('auto-plays with guarded play().catch(), pauses offscreen, and disconnects IntersectionObserver on unmount', async () => {
    const playMock = vi.fn().mockRejectedValueOnce(new Error('Autoplay blocked'));
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      value: playMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
      configurable: true,
      value: pauseMock,
    });

    const firstReel = SAMPLE_REELS[0];
    if (!firstReel) throw new Error('Expected sample reel');
    const { unmount } = render(
      <ReelCard reel={firstReel} onEndorse={vi.fn()} endorsed={false} />
    );

    expect(observeMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      ioCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver
      );
    });
    expect(playMock).toHaveBeenCalledTimes(1);

    act(() => {
      ioCallback?.(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver
      );
    });
    expect(pauseMock).toHaveBeenCalledTimes(1);

    unmount();
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  it('filters reels by player synchronously during render without redundant effects', async () => {
    const user = userEvent.setup();
    render(
      <ReelsFeed
        reels={SAMPLE_REELS}
        endorsedIds={new Set()}
        onEndorse={vi.fn()}
      />
    );

    expect(screen.getByText(/Himass 60fps Handcam/i)).toBeInTheDocument();
    expect(screen.getByText(/TanVuu Scrim Recoil/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Himass$/i }));
    expect(screen.getByText(/Himass 60fps Handcam/i)).toBeInTheDocument();
    expect(screen.queryByText(/TanVuu Scrim Recoil/i)).not.toBeInTheDocument();
  });

  it('enforces 100dvh scroll-snap, object-fit: cover, GPU marquee and prefers-reduced-motion in Reels.css', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'styles', 'Reels.css'), 'utf8');
    expect(css).toMatch(/100dvh/);
    expect(css).toMatch(/scroll-snap-type:\s*y\s+mandatory/);
    expect(css).toMatch(/object-fit:\s*cover/);
    expect(css).toMatch(/@keyframes\s+marquee/);
    expect(css).toMatch(/translate3d/);
    expect(css).toMatch(/@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)/);
  });
});
