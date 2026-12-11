import { useMemo } from 'react';
import {
  calcZoneDelta,
  getTelemetryBadge,
  type TelemetryZone,
} from '@lab5-hw1/shared';

export interface RecoilTelemetryHudProps {
  telemetry: {
    fps: number;
    verticalRecoilDeg: number;
    syncOffsetMs: number;
  };
  zone: TelemetryZone;
}

export function RecoilTelemetryHud({ telemetry, zone }: RecoilTelemetryHudProps) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;

  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  );

  const badgeState = getTelemetryBadge(fps);

  return (
    <div className="hud-overlay-canvas" aria-label="Frame recoil telemetry HUD">
      <div className="hud-header">
        <span className={`hud-badge hud-badge--${badgeState.toLowerCase()}`}>
          {badgeState}
        </span>
        <span className="hud-zone">Zone: {zone}</span>
      </div>

      <dl className="hud-metrics">
        <div>
          <dt>FPS</dt>
          <dd>{fps.toFixed(1)}</dd>
        </div>
        <div>
          <dt>Vertical Recoil</dt>
          <dd>{verticalRecoilDeg.toFixed(1)}°</dd>
        </div>
        <div>
          <dt>Sync Offset</dt>
          <dd>{syncOffsetMs}ms</dd>
        </div>
        <div>
          <dt>Zone Delta</dt>
          <dd>
            {regionalVariance >= 0 ? `+${regionalVariance.toFixed(2)}°` : `${regionalVariance.toFixed(2)}°`}
          </dd>
        </div>
      </dl>
    </div>
  );
}
