export type FoodCategory = "plantBased" | "eggsAndDairy" | "fish" | "meat";

export type FoodItem = {
  id: string;
  name: string;
  category: FoodCategory;
  carbonPerKg: number;
  aliases?: string[];
};

export type MealEntry = {
  id: string;
  foodId: string;
  name: string;
  category: FoodCategory;
  carbonPerKg: number;
  amountKg: number;
  source: "search" | "barcode" | "recipe" | "photo";
  createdAt: string;
};

export type CategoryTotals = Record<FoodCategory, number>;

export type PeriodReport = {
  userAvg: number;
  thisPeriodTotal: number;
  lastPeriodTotal: number;
  percentChange: number | null;
  categoryReports: {
    plantBased: number[];
    eggsAndDairy: number[];
    fish: number[];
    meat: number[];
  };
  periodLabels: string[];
};
