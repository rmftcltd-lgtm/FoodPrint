import { estimateCarbonFromName, estimateCategoryFromName, searchFoods } from "./foods";
import type { FoodCategory } from "./types";

export type RecipeIngredient = {
  name: string;
  amountKg: number;
  carbonPerKg: number;
  category: FoodCategory;
};

export type RecipeEstimate = {
  name: string;
  ingredients: RecipeIngredient[];
  totalCarbon: number;
  carbonPerKg: number;
  totalWeightKg: number;
};

const RECIPE_TEMPLATES: Record<string, { name: string; ingredients: { query: string; amountKg: number }[] }> = {
  "spaghetti bolognese": {
    name: "Spaghetti Bolognese",
    ingredients: [
      { query: "beef", amountKg: 0.4 },
      { query: "pasta", amountKg: 0.3 },
      { query: "tomato", amountKg: 0.3 },
      { query: "onion", amountKg: 0.1 },
      { query: "cheese", amountKg: 0.05 },
    ],
  },
  "chicken curry": {
    name: "Chicken Curry",
    ingredients: [
      { query: "chicken", amountKg: 0.5 },
      { query: "rice", amountKg: 0.3 },
      { query: "onion", amountKg: 0.15 },
      { query: "tomato", amountKg: 0.2 },
    ],
  },
  "veggie stir fry": {
    name: "Veggie Stir Fry",
    ingredients: [
      { query: "tofu", amountKg: 0.3 },
      { query: "broccoli", amountKg: 0.2 },
      { query: "carrot", amountKg: 0.15 },
      { query: "rice", amountKg: 0.25 },
    ],
  },
  "salmon bowl": {
    name: "Salmon Bowl",
    ingredients: [
      { query: "salmon", amountKg: 0.2 },
      { query: "rice", amountKg: 0.2 },
      { query: "avocado", amountKg: 0.1 },
      { query: "spinach", amountKg: 0.1 },
    ],
  },
  "lentil soup": {
    name: "Lentil Soup",
    ingredients: [
      { query: "lentils", amountKg: 0.25 },
      { query: "carrot", amountKg: 0.15 },
      { query: "onion", amountKg: 0.1 },
      { query: "potato", amountKg: 0.2 },
    ],
  },
  "cheese omelette": {
    name: "Cheese Omelette",
    ingredients: [
      { query: "eggs", amountKg: 0.15 },
      { query: "cheese", amountKg: 0.05 },
      { query: "butter", amountKg: 0.02 },
    ],
  },
};

function resolveIngredient(query: string, amountKg: number): RecipeIngredient {
  const match = searchFoods(query)[0];
  return {
    name: match?.name ?? query,
    amountKg,
    carbonPerKg: match?.carbonPerKg ?? estimateCarbonFromName(query),
    category: match?.category ?? estimateCategoryFromName(query),
  };
}

function parseIngredientLine(line: string): RecipeIngredient | null {
  const cleaned = line.trim();
  if (!cleaned) return null;

  // e.g. "200g chicken", "0.2 kg beef", "2 eggs"
  const withUnit = cleaned.match(/^(\d+(?:\.\d+)?)\s*(kg|g|grams?|ml)?\s+(.+)$/i);
  if (withUnit) {
    const qty = parseFloat(withUnit[1]);
    const unit = (withUnit[2] || "").toLowerCase();
    const name = withUnit[3].trim();
    let amountKg = qty;
    if (unit.startsWith("g") || unit === "ml") amountKg = qty / 1000;
    if (!unit && qty > 10) amountKg = qty / 1000; // assume grams when large number
    if (!unit && qty <= 10 && /egg/i.test(name)) amountKg = qty * 0.06;
    return resolveIngredient(name, Math.max(amountKg, 0.01));
  }

  return resolveIngredient(cleaned, 0.15);
}

export function estimateRecipe(input: string): RecipeEstimate {
  const raw = input.trim();
  const lower = raw.toLowerCase();

  // Match known recipe templates by name keywords
  for (const [key, template] of Object.entries(RECIPE_TEMPLATES)) {
    if (lower.includes(key) || key.includes(lower)) {
      const ingredients = template.ingredients.map((i) =>
        resolveIngredient(i.query, i.amountKg),
      );
      return finalize(template.name, ingredients);
    }
  }

  // Multi-line ingredient list
  if (raw.includes("\n") || raw.includes(",")) {
    const parts = raw.split(/[\n,]+/).map((p) => p.trim()).filter(Boolean);
    const ingredients = parts
      .map(parseIngredientLine)
      .filter((x): x is RecipeIngredient => Boolean(x));
    if (ingredients.length > 0) {
      return finalize("Custom recipe", ingredients);
    }
  }

  // URL or free-text name — fall back to a balanced default plate
  const inferred = searchFoods(raw);
  if (inferred.length > 0) {
    const main = inferred[0];
    const ingredients = [
      resolveIngredient(main.id, 0.25),
      resolveIngredient("rice", 0.2),
      resolveIngredient("broccoli", 0.15),
    ];
    return finalize(raw.slice(0, 60) || main.name, ingredients);
  }

  const ingredients = [
    resolveIngredient("chicken", 0.25),
    resolveIngredient("rice", 0.2),
    resolveIngredient("carrot", 0.15),
  ];
  return finalize(raw || "Recipe", ingredients);
}

function finalize(name: string, ingredients: RecipeIngredient[]): RecipeEstimate {
  const totalWeightKg = ingredients.reduce((s, i) => s + i.amountKg, 0);
  const totalCarbon = ingredients.reduce(
    (s, i) => s + i.carbonPerKg * i.amountKg,
    0,
  );
  const carbonPerKg = totalWeightKg > 0 ? totalCarbon / totalWeightKg : 0;
  return { name, ingredients, totalCarbon, carbonPerKg, totalWeightKg };
}

export const SUGGESTED_RECIPES = Object.keys(RECIPE_TEMPLATES);
