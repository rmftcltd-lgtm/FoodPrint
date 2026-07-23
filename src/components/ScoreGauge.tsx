"use client";

import { FOODPRINT_UNIT, FOODPRINT_UNIT_INFO, SCORE_GAUGE_MAX, getScoreColor, getScoreLabel } from "@/lib/foods";

type Props = {
  score: number;
  loading?: boolean;
};

export function ScoreGauge({ score, loading }: Props) {
  const clamped = Math.min(Math.max(score, 0), SCORE_GAUGE_MAX);
  const pct = (clamped / SCORE_GAUGE_MAX) * 100;
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  return (
    <section className="score-gauge" aria-label="Foodprint score">
      <div className="score-gauge__ring" style={{ ["--score-pct" as string]: `${pct}%`, ["--score-color" as string]: color }}>
        <div className="score-gauge__inner">
          {loading ? (
            <p className="score-gauge__loading">Calculating…</p>
          ) : (
            <>
              <p className="score-gauge__value">{score.toFixed(1)}</p>
              <p className="score-gauge__unit">{FOODPRINT_UNIT}</p>
              <p className="score-gauge__label" style={{ color }}>{label}</p>
            </>
          )}
        </div>
      </div>
      <p className="score-gauge__hint">{FOODPRINT_UNIT_INFO}</p>
    </section>
  );
}
