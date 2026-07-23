"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useMeals } from "@/hooks/useMeals";
import { FOODPRINT_UNIT } from "@/lib/foods";
import { SUGGESTED_RECIPES, estimateRecipe, type RecipeEstimate } from "@/lib/recipes";

export default function RecipePage() {
  const router = useRouter();
  const { logMeal } = useMeals();
  const [input, setInput] = useState("");
  const [estimate, setEstimate] = useState<RecipeEstimate | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const runEstimate = (value: string) => {
    const result = estimateRecipe(value);
    setEstimate(result);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    runEstimate(input);
  };

  const save = () => {
    if (!estimate) return;
    logMeal({
      foodId: `recipe:${estimate.name.toLowerCase().replace(/\s+/g, "-")}`,
      name: estimate.name,
      category: estimate.ingredients
        .slice()
        .sort((a, b) => b.carbonPerKg * b.amountKg - a.carbonPerKg * a.amountKg)[0]
        ?.category ?? "plantBased",
      carbonPerKg: estimate.carbonPerKg,
      amountKg: estimate.totalWeightKg,
      source: "recipe",
    });
    setToast("Recipe logged");
    setTimeout(() => {
      setToast(null);
      router.push("/app");
    }, 700);
  };

  return (
    <div>
      <h1 className="page-title">Add recipe</h1>
      <p className="page-lead">
        Give us a recipe name or ingredient list, and we&apos;ll figure out the carbon footprint.
      </p>

      <div className="panel">
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="recipe">Recipe name, URL, or ingredients</label>
            <textarea
              id="recipe"
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={"Spaghetti Bolognese\nor\n200g chicken\n150g rice\n100g broccoli"}
            />
          </div>
          <button type="submit" className="btn btn-solid">
            Estimate footprint
          </button>
        </form>

        <div className="actions-row">
          {SUGGESTED_RECIPES.map((name) => (
            <button
              key={name}
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setInput(name);
                runEstimate(name);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {estimate && (
        <div className="panel">
          <h2>{estimate.name}</h2>
          <p className="page-lead">
            <strong>{estimate.totalCarbon.toFixed(2)} kg CO₂e</strong> total ·{" "}
            <strong>{estimate.carbonPerKg.toFixed(1)} {FOODPRINT_UNIT}</strong> intensity ·{" "}
            {(estimate.totalWeightKg * 1000).toFixed(0)}g food
          </p>

          <div className="recipe-ingredients">
            <ul>
              {estimate.ingredients.map((ing) => (
                <li key={`${ing.name}-${ing.amountKg}`}>
                  <span>
                    {ing.name}{" "}
                    <span style={{ color: "rgba(16,36,28,0.55)" }}>
                      ({(ing.amountKg * 1000).toFixed(0)}g)
                    </span>
                  </span>
                  <strong>{(ing.carbonPerKg * ing.amountKg).toFixed(2)}</strong>
                </li>
              ))}
            </ul>
          </div>

          <button type="button" className="btn btn-solid" onClick={save}>
            Add recipe to foodprint
          </button>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
