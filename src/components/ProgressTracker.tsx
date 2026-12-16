import type { CSSProperties } from 'react';
import './ProgressTracker.css';

/** Geometry of the SVG viewBox — the ring is scaled to `diameter` via CSS. */
const CENTER = 28;
const RADIUS = 24;

/**
 * Circular step counter — a track ring with a progress arc and a `value/total`
 * label in the middle. Recreates the production Wise onboarding tracker.
 */
export function ProgressTracker({ value, total, diameter = 56 }: { value: number; total: number; diameter?: number }) {
  const progress = total > 0 ? Math.min(Math.max(value / total, 0), 1) : 0;
  const angle = progress * 2 * Math.PI;
  const endX = CENTER + RADIUS * Math.sin(angle);
  const endY = CENTER - RADIUS * Math.cos(angle);

  return (
    <div className="progress-tracker" style={{ '--progress-tracker-diameter': `${diameter}px` } as CSSProperties}>
      <div className="progress-tracker__inner">
        <svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" className="progress-tracker__circle">
          <circle cx={CENTER} cy={CENTER} r={RADIUS} stroke="var(--color-interactive-contrast)" strokeWidth="8" fill="none" />
        </svg>
        {progress > 0 && (
          <svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" className="progress-tracker__circle">
            {/* An arc can't close a full circle — start and end would coincide */}
            {progress === 1 ? (
              <circle cx={CENTER} cy={CENTER} r={RADIUS} stroke="var(--color-interactive-primary)" strokeWidth="8" fill="none" />
            ) : (
              <path
                d={`M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 ${progress > 0.5 ? 1 : 0} 1 ${endX} ${endY}`}
                stroke="var(--color-interactive-primary)"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
              />
            )}
          </svg>
        )}
        <h6 className="np-display np-text-display-small progress-tracker__label">{value}/{total}</h6>
      </div>
    </div>
  );
}
