"use client";

import { CATEGORY_COLORS, CATEGORY_LABELS, FOODPRINT_UNIT } from "@/lib/foods";
import type { FoodCategory, PeriodReport } from "@/lib/types";

const CATEGORIES: FoodCategory[] = ["plantBased", "eggsAndDairy", "fish", "meat"];

type Props = {
  report: PeriodReport;
  mode: "week" | "month";
};

export function PeriodChart({ report, mode }: Props) {
  const max = Math.max(
    1,
    ...report.periodLabels.map((_, i) =>
      CATEGORIES.reduce((sum, cat) => sum + report.categoryReports[cat][i], 0),
    ),
  );

  const change = report.percentChange;
  const changeText =
    change == null
      ? null
      : `${change > 0 ? "+" : ""}${change.toFixed(0)}% vs last ${mode}`;

  return (
    <section className="period-chart">
      <div className="period-chart__header">
        <div>
          <h2>
            {report.thisPeriodTotal.toFixed(1)} {FOODPRINT_UNIT} this {mode}
          </h2>
          {changeText && (
            <p className={change != null && change > 0 ? "is-up" : "is-down"}>
              {changeText}
            </p>
          )}
        </div>
        <ul className="period-chart__legend">
          {CATEGORIES.map((cat) => (
            <li key={cat}>
              <span style={{ background: CATEGORY_COLORS[cat] }} />
              {CATEGORY_LABELS[cat]}
            </li>
          ))}
        </ul>
      </div>

      <div className="period-chart__bars" role="img" aria-label={`Category breakdown by ${mode}`}>
        {report.periodLabels.map((label, i) => {
          const values = CATEGORIES.map((cat) => report.categoryReports[cat][i]);
          const total = values.reduce((a, b) => a + b, 0);
          return (
            <div key={`${label}-${i}`} className="period-chart__col">
              <div className="period-chart__stack" style={{ height: `${(total / max) * 100}%` }}>
                {CATEGORIES.map((cat, idx) => {
                  const value = values[idx];
                  if (value <= 0) return null;
                  return (
                    <div
                      key={cat}
                      className="period-chart__segment"
                      style={{
                        flexGrow: value,
                        background: CATEGORY_COLORS[cat],
                      }}
                      title={`${CATEGORY_LABELS[cat]}: ${value.toFixed(2)}`}
                    />
                  );
                })}
              </div>
              <span className="period-chart__tick">{label}</span>
            </div>
          );
        })}
      </div>

      <p className="period-chart__note">
        Meat usually dominates footprint. Shorter bars mean a more sustainable diet.
      </p>
    </section>
  );
}
