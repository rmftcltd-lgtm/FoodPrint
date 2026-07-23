import type { MealEntry, PeriodReport, FoodCategory } from "./types";

const STORAGE_KEY = "foodprint.meals.v1";
const ONBOARDING_KEY = "foodprint.onboarding.seen";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadMeals(): MealEntry[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MealEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMeals(meals: MealEntry[]): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
}

export function addMeal(entry: Omit<MealEntry, "id" | "createdAt">): MealEntry {
  const meal: MealEntry = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const meals = loadMeals();
  meals.unshift(meal);
  saveMeals(meals);
  return meal;
}

export function removeMeal(id: string): void {
  saveMeals(loadMeals().filter((m) => m.id !== id));
}

export function clearMeals(): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function hasSeenOnboarding(): boolean {
  if (!canUseStorage()) return true;
  return window.localStorage.getItem(ONBOARDING_KEY) === "1";
}

export function markOnboardingSeen(): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(ONBOARDING_KEY, "1");
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + diff);
  return d;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function mealImpact(meal: MealEntry): number {
  return meal.carbonPerKg * meal.amountKg;
}

function emptyCategories(): Record<FoodCategory, number> {
  return { plantBased: 0, eggsAndDairy: 0, fish: 0, meat: 0 };
}

export function buildWeeklyReport(meals: MealEntry[], weeks = 4): PeriodReport {
  const now = new Date();
  const thisWeekStart = startOfWeek(now);
  const buckets: { start: Date; totals: Record<FoodCategory, number> }[] = [];

  for (let i = weeks - 1; i >= 0; i -= 1) {
    const start = new Date(thisWeekStart);
    start.setDate(start.getDate() - i * 7);
    buckets.push({ start, totals: emptyCategories() });
  }

  for (const meal of meals) {
    const created = new Date(meal.createdAt);
    for (let i = 0; i < buckets.length; i += 1) {
      const start = buckets[i].start;
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      if (created >= start && created < end) {
        buckets[i].totals[meal.category] += mealImpact(meal);
        break;
      }
    }
  }

  const totals = buckets.map((b) =>
    Object.values(b.totals).reduce((sum, v) => sum + v, 0),
  );
  const thisPeriodTotal = totals[totals.length - 1] ?? 0;
  const lastPeriodTotal = totals[totals.length - 2] ?? 0;
  const allImpacts = meals.map(mealImpact);
  const userAvg =
    allImpacts.length === 0
      ? 0
      : allImpacts.reduce((a, b) => a + b, 0) / Math.max(meals.length, 1);

  let percentChange: number | null = null;
  if (lastPeriodTotal > 0) {
    percentChange = ((thisPeriodTotal - lastPeriodTotal) / lastPeriodTotal) * 100;
  }

  const periodLabels = buckets.map((b) =>
    b.start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  );

  return {
    userAvg,
    thisPeriodTotal,
    lastPeriodTotal,
    percentChange,
    categoryReports: {
      plantBased: buckets.map((b) => b.totals.plantBased),
      eggsAndDairy: buckets.map((b) => b.totals.eggsAndDairy),
      fish: buckets.map((b) => b.totals.fish),
      meat: buckets.map((b) => b.totals.meat),
    },
    periodLabels,
  };
}

export function buildMonthlyReport(meals: MealEntry[], months = 4): PeriodReport {
  const now = new Date();
  const thisMonth = startOfMonth(now);
  const buckets: { start: Date; totals: Record<FoodCategory, number> }[] = [];

  for (let i = months - 1; i >= 0; i -= 1) {
    const start = new Date(thisMonth.getFullYear(), thisMonth.getMonth() - i, 1);
    buckets.push({ start, totals: emptyCategories() });
  }

  for (const meal of meals) {
    const created = new Date(meal.createdAt);
    for (let i = 0; i < buckets.length; i += 1) {
      const start = buckets[i].start;
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      if (created >= start && created < end) {
        buckets[i].totals[meal.category] += mealImpact(meal);
        break;
      }
    }
  }

  const totals = buckets.map((b) =>
    Object.values(b.totals).reduce((sum, v) => sum + v, 0),
  );
  const thisPeriodTotal = totals[totals.length - 1] ?? 0;
  const lastPeriodTotal = totals[totals.length - 2] ?? 0;
  const allImpacts = meals.map(mealImpact);
  const userAvg =
    allImpacts.length === 0
      ? 0
      : allImpacts.reduce((a, b) => a + b, 0) / Math.max(meals.length, 1);

  let percentChange: number | null = null;
  if (lastPeriodTotal > 0) {
    percentChange = ((thisPeriodTotal - lastPeriodTotal) / lastPeriodTotal) * 100;
  }

  const periodLabels = buckets.map((b) =>
    b.start.toLocaleDateString(undefined, { month: "short" }),
  );

  return {
    userAvg,
    thisPeriodTotal,
    lastPeriodTotal,
    percentChange,
    categoryReports: {
      plantBased: buckets.map((b) => b.totals.plantBased),
      eggsAndDairy: buckets.map((b) => b.totals.eggsAndDairy),
      fish: buckets.map((b) => b.totals.fish),
      meat: buckets.map((b) => b.totals.meat),
    },
    periodLabels,
  };
}

export function seedDemoMeals(): MealEntry[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const demo: Omit<MealEntry, "id">[] = [
    { foodId: "lentils", name: "Lentils", category: "plantBased", carbonPerKg: 0.9, amountKg: 0.2, source: "search", createdAt: new Date(now - 1 * day).toISOString() },
    { foodId: "chicken", name: "Chicken", category: "meat", carbonPerKg: 6.9, amountKg: 0.25, source: "search", createdAt: new Date(now - 1 * day).toISOString() },
    { foodId: "rice", name: "Rice", category: "plantBased", carbonPerKg: 4.5, amountKg: 0.15, source: "search", createdAt: new Date(now - 2 * day).toISOString() },
    { foodId: "milk", name: "Milk", category: "eggsAndDairy", carbonPerKg: 3.2, amountKg: 0.25, source: "barcode", createdAt: new Date(now - 2 * day).toISOString() },
    { foodId: "salmon", name: "Salmon", category: "fish", carbonPerKg: 6.0, amountKg: 0.18, source: "search", createdAt: new Date(now - 3 * day).toISOString() },
    { foodId: "broccoli", name: "Broccoli", category: "plantBased", carbonPerKg: 0.8, amountKg: 0.2, source: "photo", createdAt: new Date(now - 4 * day).toISOString() },
    { foodId: "beef", name: "Beef", category: "meat", carbonPerKg: 60, amountKg: 0.15, source: "search", createdAt: new Date(now - 8 * day).toISOString() },
    { foodId: "cheese", name: "Cheese", category: "eggsAndDairy", carbonPerKg: 23.9, amountKg: 0.05, source: "search", createdAt: new Date(now - 9 * day).toISOString() },
    { foodId: "tofu", name: "Tofu", category: "plantBased", carbonPerKg: 3.2, amountKg: 0.2, source: "recipe", createdAt: new Date(now - 10 * day).toISOString() },
    { foodId: "eggs", name: "Eggs", category: "eggsAndDairy", carbonPerKg: 4.5, amountKg: 0.12, source: "search", createdAt: new Date(now - 12 * day).toISOString() },
  ];
  const meals = demo.map((d) => ({ ...d, id: crypto.randomUUID() }));
  saveMeals(meals);
  return meals;
}
