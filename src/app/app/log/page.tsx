"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMeals } from "@/hooks/useMeals";
import { CATEGORY_LABELS, FOODPRINT_UNIT, searchFoods } from "@/lib/foods";
import type { FoodItem } from "@/lib/types";

export default function LogPage() {
  const router = useRouter();
  const { logMeal } = useMeals();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState("150");
  const [toast, setToast] = useState<string | null>(null);

  const results = useMemo(() => searchFoods(query), [query]);

  const save = () => {
    if (!selected) return;
    const amountKg = Math.max(parseFloat(grams) || 0, 1) / 1000;
    logMeal({
      foodId: selected.id,
      name: selected.name,
      category: selected.category,
      carbonPerKg: selected.carbonPerKg,
      amountKg,
      source: "search",
    });
    setToast(`Logged ${selected.name}`);
    setTimeout(() => {
      setToast(null);
      router.push("/app");
    }, 700);
  };

  return (
    <div>
      <h1 className="page-title">Log food</h1>
      <p className="page-lead">
        Search unpackaged foods and log a portion. Intensities are kg CO₂e per kg of food.
      </p>

      <div className="panel">
        <div className="field">
          <label htmlFor="food-search">Search foods</label>
          <input
            id="food-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(null);
            }}
            placeholder="e.g. lentils, chicken, rice"
            autoComplete="off"
          />
        </div>

        <div className="food-list">
          {results.map((food) => (
            <button
              key={food.id}
              type="button"
              className="food-row"
              style={{
                width: "100%",
                textAlign: "left",
                background: selected?.id === food.id ? "var(--fp-mint)" : "transparent",
                border: 0,
                cursor: "pointer",
              }}
              onClick={() => setSelected(food)}
            >
              <div>
                <h3>{food.name}</h3>
                <p>
                  <span className="chip">{CATEGORY_LABELS[food.category]}</span>
                  {food.carbonPerKg.toFixed(1)} {FOODPRINT_UNIT}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="panel">
          <h2>Portion for {selected.name}</h2>
          <div className="field">
            <label htmlFor="grams">Amount (grams)</label>
            <input
              id="grams"
              type="number"
              min={1}
              value={grams}
              onChange={(e) => setGrams(e.target.value)}
            />
          </div>
          <p className="page-lead" style={{ marginBottom: "1rem" }}>
            Estimated impact:{" "}
            <strong>
              {((selected.carbonPerKg * (Math.max(parseFloat(grams) || 0, 0) / 1000))).toFixed(2)}{" "}
              {FOODPRINT_UNIT}
            </strong>
          </p>
          <button type="button" className="btn btn-solid" onClick={save}>
            Add to foodprint
          </button>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
