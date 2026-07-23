import type { FoodCategory, FoodItem } from "./types";

/**
 * Carbon intensity factors (kg CO₂e / kg food), primarily from
 * Poore & Nemecek (2018) / Our World in Data food emissions research.
 * Values power the Foodprint score unit used in-app.
 */
export const FOODS: FoodItem[] = [
  { id: "beef", name: "Beef", category: "meat", carbonPerKg: 60, aliases: ["steak", "burger", "mince"] },
  { id: "lamb", name: "Lamb", category: "meat", carbonPerKg: 24, aliases: ["mutton"] },
  { id: "pork", name: "Pork", category: "meat", carbonPerKg: 7.6, aliases: ["bacon", "ham"] },
  { id: "chicken", name: "Chicken", category: "meat", carbonPerKg: 6.9, aliases: ["poultry"] },
  { id: "turkey", name: "Turkey", category: "meat", carbonPerKg: 10.9 },
  { id: "salmon", name: "Salmon", category: "fish", carbonPerKg: 6.0, aliases: ["fish"] },
  { id: "cod", name: "Cod", category: "fish", carbonPerKg: 2.8 },
  { id: "tuna", name: "Tuna", category: "fish", carbonPerKg: 6.1 },
  { id: "prawns", name: "Prawns", category: "fish", carbonPerKg: 26.9, aliases: ["shrimp"] },
  { id: "cheese", name: "Cheese", category: "eggsAndDairy", carbonPerKg: 23.9 },
  { id: "milk", name: "Milk", category: "eggsAndDairy", carbonPerKg: 3.2, aliases: ["dairy"] },
  { id: "butter", name: "Butter", category: "eggsAndDairy", carbonPerKg: 12.1 },
  { id: "yogurt", name: "Yogurt", category: "eggsAndDairy", carbonPerKg: 2.5, aliases: ["yoghurt"] },
  { id: "eggs", name: "Eggs", category: "eggsAndDairy", carbonPerKg: 4.5 },
  { id: "rice", name: "Rice", category: "plantBased", carbonPerKg: 4.5 },
  { id: "pasta", name: "Pasta", category: "plantBased", carbonPerKg: 1.4, aliases: ["noodles"] },
  { id: "bread", name: "Bread", category: "plantBased", carbonPerKg: 1.4 },
  { id: "potato", name: "Potatoes", category: "plantBased", carbonPerKg: 0.5, aliases: ["potato"] },
  { id: "tomato", name: "Tomatoes", category: "plantBased", carbonPerKg: 2.1, aliases: ["tomato"] },
  { id: "onion", name: "Onions", category: "plantBased", carbonPerKg: 0.5 },
  { id: "carrot", name: "Carrots", category: "plantBased", carbonPerKg: 0.4 },
  { id: "broccoli", name: "Broccoli", category: "plantBased", carbonPerKg: 0.8 },
  { id: "apple", name: "Apples", category: "plantBased", carbonPerKg: 0.4 },
  { id: "banana", name: "Bananas", category: "plantBased", carbonPerKg: 0.8 },
  { id: "orange", name: "Oranges", category: "plantBased", carbonPerKg: 0.4 },
  { id: "berries", name: "Berries", category: "plantBased", carbonPerKg: 1.4, aliases: ["strawberry", "blueberry"] },
  { id: "tofu", name: "Tofu", category: "plantBased", carbonPerKg: 3.2 },
  { id: "lentils", name: "Lentils", category: "plantBased", carbonPerKg: 0.9 },
  { id: "chickpeas", name: "Chickpeas", category: "plantBased", carbonPerKg: 1.0, aliases: ["hummus"] },
  { id: "beans", name: "Beans", category: "plantBased", carbonPerKg: 1.0 },
  { id: "nuts", name: "Nuts", category: "plantBased", carbonPerKg: 0.4, aliases: ["almond", "walnut"] },
  { id: "oats", name: "Oats", category: "plantBased", carbonPerKg: 1.6, aliases: ["oatmeal"] },
  { id: "olive-oil", name: "Olive oil", category: "plantBased", carbonPerKg: 6.0 },
  { id: "avocado", name: "Avocado", category: "plantBased", carbonPerKg: 2.5 },
  { id: "chocolate", name: "Dark chocolate", category: "plantBased", carbonPerKg: 46.7, aliases: ["chocolate"] },
  { id: "coffee", name: "Coffee", category: "plantBased", carbonPerKg: 16.5 },
  { id: "tea", name: "Tea", category: "plantBased", carbonPerKg: 1.9 },
  { id: "mushroom", name: "Mushrooms", category: "plantBased", carbonPerKg: 1.0 },
  { id: "spinach", name: "Spinach", category: "plantBased", carbonPerKg: 0.5, aliases: ["leafy greens", "lettuce"] },
  { id: "corn", name: "Corn", category: "plantBased", carbonPerKg: 1.1, aliases: ["maize"] },
];

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  plantBased: "Plant-based",
  eggsAndDairy: "Eggs & dairy",
  fish: "Fish",
  meat: "Meat",
};

export const CATEGORY_COLORS: Record<FoodCategory, string> = {
  plantBased: "#3D8B6E",
  eggsAndDairy: "#C4A35A",
  fish: "#4A7C9B",
  meat: "#B85C38",
};

export const FOODPRINT_UNIT = "foodprints";
export const FOODPRINT_UNIT_INFO =
  "Foodprints is equivalent to kg of CO₂e per kg of food. Lower scores mean a more sustainable diet.";

/** Typical daily diet averages ~7–12 foodprints; gauge tops out near global food system share framing. */
export const SCORE_GAUGE_MAX = 26.7;

export function searchFoods(query: string): FoodItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return FOODS.slice(0, 12);
  return FOODS.filter((food) => {
    if (food.name.toLowerCase().includes(q)) return true;
    return food.aliases?.some((alias) => alias.toLowerCase().includes(q));
  }).slice(0, 20);
}

export function getFoodById(id: string): FoodItem | undefined {
  return FOODS.find((f) => f.id === id);
}

export function estimateCategoryFromName(name: string): FoodCategory {
  const n = name.toLowerCase();
  if (/(beef|steak|lamb|pork|bacon|chicken|turkey|meat|burger|sausage)/.test(n)) {
    return "meat";
  }
  if (/(salmon|tuna|cod|fish|prawn|shrimp|seafood)/.test(n)) {
    return "fish";
  }
  if (/(milk|cheese|yogurt|yoghurt|butter|cream|egg)/.test(n)) {
    return "eggsAndDairy";
  }
  return "plantBased";
}

export function estimateCarbonFromName(name: string): number {
  const matches = searchFoods(name);
  if (matches.length > 0 && name.trim()) {
    const exact = matches.find((m) => m.name.toLowerCase() === name.trim().toLowerCase());
    if (exact) return exact.carbonPerKg;
    // Prefer stronger keyword hits among aliases
    const q = name.toLowerCase();
    const aliasHit = matches.find((m) =>
      m.aliases?.some((a) => q.includes(a.toLowerCase()) || a.toLowerCase().includes(q)),
    );
    if (aliasHit) return aliasHit.carbonPerKg;
  }
  const category = estimateCategoryFromName(name);
  const defaults: Record<FoodCategory, number> = {
    meat: 12,
    fish: 6,
    eggsAndDairy: 5,
    plantBased: 1.5,
  };
  return defaults[category];
}

export function getScoreColor(avg: number): string {
  if (avg < 4) return "#1F7A4D";
  if (avg < 12) return "#6BA84F";
  if (avg < 16) return "#C9A227";
  if (avg < 20) return "#D97706";
  return "#C2410C";
}

export function getScoreLabel(avg: number): string {
  if (avg < 4) return "Excellent";
  if (avg < 12) return "Good";
  if (avg < 16) return "Fair";
  if (avg < 20) return "High impact";
  return "Very high impact";
}
