"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useMeals } from "@/hooks/useMeals";
import { CATEGORY_LABELS, FOODPRINT_UNIT } from "@/lib/foods";
import type { ProductLookup } from "@/lib/open-food-facts";

const SAMPLE_BARCODES = [
  { code: "3017620422003", label: "Nutella" },
  { code: "5000112589267", label: "Coca-Cola" },
  { code: "5449000000996", label: "Coca-Cola (EU)" },
];

export default function ScanPage() {
  const router = useRouter();
  const { logMeal } = useMeals();
  const [barcode, setBarcode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductLookup | null>(null);
  const [grams, setGrams] = useState("100");
  const [toast, setToast] = useState<string | null>(null);

  const lookup = async (code: string) => {
    setLoading(true);
    setError(null);
    setProduct(null);
    try {
      const res = await fetch(`/api/barcode?barcode=${encodeURIComponent(code)}`);
      if (!res.ok) {
        setError(res.status === 404 ? "Product not found in Open Food Facts." : "Lookup failed.");
        return;
      }
      const data = (await res.json()) as ProductLookup;
      setProduct(data);
      setBarcode(data.barcode);
    } catch {
      setError("Network error while looking up barcode.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!barcode.trim()) return;
    void lookup(barcode.trim());
  };

  const save = () => {
    if (!product) return;
    const amountKg = Math.max(parseFloat(grams) || 0, 1) / 1000;
    logMeal({
      foodId: `barcode:${product.barcode}`,
      name: product.brand ? `${product.name} (${product.brand})` : product.name,
      category: product.category,
      carbonPerKg: product.carbonPerKg,
      amountKg,
      source: "barcode",
    });
    setToast("Barcode meal logged");
    setTimeout(() => {
      setToast(null);
      router.push("/app");
    }, 700);
  };

  return (
    <div>
      <h1 className="page-title">Scan barcode</h1>
      <p className="page-lead">
        Enter a product barcode to look it up. Camera scanning can be added later — typing works everywhere.
      </p>

      <div className="panel">
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="barcode">Barcode</label>
            <input
              id="barcode"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="e.g. 3017620422003"
              inputMode="numeric"
            />
          </div>
          <button type="submit" className="btn btn-solid" disabled={loading}>
            {loading ? "Looking up…" : "Look up product"}
          </button>
        </form>

        <div className="actions-row" style={{ marginTop: "1rem" }}>
          {SAMPLE_BARCODES.map((sample) => (
            <button
              key={sample.code}
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                setBarcode(sample.code);
                void lookup(sample.code);
              }}
            >
              Try {sample.label}
            </button>
          ))}
        </div>

        {error && <p className="empty-state" style={{ color: "var(--fp-clay)" }}>{error}</p>}
      </div>

      {product && (
        <div className="panel">
          <h2>Product match</h2>
          <div className="product-preview">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.imageUrl} alt="" />
            ) : (
              <div style={{ width: 72, height: 72, background: "var(--fp-mint)" }} />
            )}
            <div>
              <h3 style={{ margin: 0 }}>{product.name}</h3>
              <p style={{ margin: "0.35rem 0 0", color: "rgba(16,36,28,0.65)" }}>
                <span className="chip">{CATEGORY_LABELS[product.category]}</span>
                ~{product.carbonPerKg.toFixed(1)} {FOODPRINT_UNIT}
                {product.matchedFoodName ? ` · matched to ${product.matchedFoodName}` : ""}
              </p>
            </div>
          </div>

          <div className="field">
            <label htmlFor="scan-grams">Amount (grams)</label>
            <input
              id="scan-grams"
              type="number"
              min={1}
              value={grams}
              onChange={(e) => setGrams(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-solid" onClick={save}>
            Add to foodprint
          </button>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
