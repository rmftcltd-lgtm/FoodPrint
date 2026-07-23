"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ScoreGauge } from "@/components/ScoreGauge";
import { PeriodChart } from "@/components/PeriodChart";
import { useMeals } from "@/hooks/useMeals";
import { buildMonthlyReport, buildWeeklyReport, hasSeenOnboarding } from "@/lib/storage";
import { CATEGORY_LABELS, FOODPRINT_UNIT } from "@/lib/foods";

export default function DashboardPage() {
  const router = useRouter();
  const { meals, ready, loadDemo, reset, deleteMeal } = useMeals();
  const [mode, setMode] = useState<"week" | "month">("week");

  useEffect(() => {
    if (!ready) return;
    if (!hasSeenOnboarding()) {
      router.replace("/onboarding");
    }
  }, [ready, router]);

  const report = useMemo(
    () => (mode === "week" ? buildWeeklyReport(meals) : buildMonthlyReport(meals)),
    [meals, mode],
  );

  return (
    <div>
      <h1 className="page-title">Your foodprint</h1>
      <p className="page-lead">
        Average intensity across logged meals, plus a {mode}ly breakdown by food category.
      </p>

      <ScoreGauge score={report.userAvg} loading={!ready} />

      <div className="segmented" role="tablist" aria-label="Time span">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "week"}
          className={mode === "week" ? "is-active" : undefined}
          onClick={() => setMode("week")}
        >
          Weekly
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "month"}
          className={mode === "month" ? "is-active" : undefined}
          onClick={() => setMode("month")}
        >
          Monthly
        </button>
      </div>

      <div className="panel">
        <PeriodChart report={report} mode={mode} />
      </div>

      <div className="panel">
        <h2>Recent meals</h2>
        {!ready ? (
          <p className="empty-state">Loading…</p>
        ) : meals.length === 0 ? (
          <div className="empty-state">
            <p>No meals logged yet. Add food, scan a barcode, or load a demo week.</p>
            <div className="actions-row">
              <button type="button" className="btn btn-solid" onClick={loadDemo}>
                Load demo data
              </button>
            </div>
          </div>
        ) : (
          <div className="food-list">
            {meals.slice(0, 12).map((meal) => (
              <div key={meal.id} className="food-row">
                <div>
                  <h3>{meal.name}</h3>
                  <p>
                    <span className="chip">{CATEGORY_LABELS[meal.category]}</span>
                    {(meal.carbonPerKg * meal.amountKg).toFixed(2)} {FOODPRINT_UNIT} ·{" "}
                    {(meal.amountKg * 1000).toFixed(0)}g · {meal.source}
                  </p>
                </div>
                <button type="button" className="btn btn-quiet" onClick={() => deleteMeal(meal.id)}>
                  Remove
                </button>
              </div>
            ))}
            <div className="actions-row">
              <button type="button" className="btn btn-quiet" onClick={loadDemo}>
                Reload demo
              </button>
              <button type="button" className="btn btn-quiet" onClick={reset}>
                Clear all
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
