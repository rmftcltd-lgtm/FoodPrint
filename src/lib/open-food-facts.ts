import { estimateCarbonFromName, estimateCategoryFromName, searchFoods } from "./foods";
import type { FoodCategory } from "./types";

export type ProductLookup = {
  barcode: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  category: FoodCategory;
  carbonPerKg: number;
  matchedFoodName?: string;
};

type OpenFoodFactsProduct = {
  product_name?: string;
  product_name_en?: string;
  brands?: string;
  image_front_small_url?: string;
  image_url?: string;
  categories_tags?: string[];
};

type OpenFoodFactsResponse = {
  status: number;
  product?: OpenFoodFactsProduct;
};

export async function lookupBarcode(barcode: string): Promise<ProductLookup | null> {
  const cleaned = barcode.replace(/\D/g, "");
  if (cleaned.length < 8) return null;

  const res = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${cleaned}.json?fields=product_name,product_name_en,brands,image_front_small_url,image_url,categories_tags`,
    {
      headers: {
        "User-Agent": "FoodprintApp/1.0 (educational clone; contact: local)",
        Accept: "application/json",
      },
      cache: "force-cache",
    },
  );

  if (!res.ok) return null;
  const data = (await res.json()) as OpenFoodFactsResponse;
  if (data.status !== 1 || !data.product) return null;

  const name =
    data.product.product_name_en ||
    data.product.product_name ||
    "Unknown product";

  const categoryHints = (data.product.categories_tags || []).join(" ");
  const searchBlob = `${name} ${categoryHints}`;
  const matches = searchFoods(searchBlob);
  const best = matches[0];

  return {
    barcode: cleaned,
    name,
    brand: data.product.brands,
    imageUrl: data.product.image_front_small_url || data.product.image_url,
    category: best?.category ?? estimateCategoryFromName(searchBlob),
    carbonPerKg: best?.carbonPerKg ?? estimateCarbonFromName(searchBlob),
    matchedFoodName: best?.name,
  };
}
