"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { markOnboardingSeen } from "@/lib/storage";

const SLIDES = [
  {
    title: "Welcome to Foodprint",
    description: "Track the sustainability of your diet with a simple foodprint score.",
    mark: "FP",
  },
  {
    title: "Works with unpackaged foods",
    description: "Log fresh ingredients and see their carbon intensity instantly.",
    mark: "01",
  },
  {
    title: "Products with barcodes",
    description: "Enter a barcode and we’ll estimate the product’s carbon footprint.",
    mark: "02",
  },
  {
    title: "…and recipes",
    description: "Give us a recipe name or ingredient list to get a meal footprint.",
    mark: "03",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  useEffect(() => {
    // Prefetch app route for a snappy finish
    router.prefetch("/app");
  }, [router]);

  const finish = () => {
    markOnboardingSeen();
    router.push("/app");
  };

  const next = () => {
    if (isLast) finish();
    else setIndex((i) => i + 1);
  };

  return (
    <main className="onboarding">
      <div className="onboarding__card">
        <div className="onboarding__art" key={slide.mark}>
          {slide.mark}
        </div>
        <div className="onboarding__dots" aria-hidden="true">
          {SLIDES.map((_, i) => (
            <span key={i} className={i === index ? "is-active" : undefined} />
          ))}
        </div>
        <h1>{slide.title}</h1>
        <p>{slide.description}</p>
        <div className="actions-row" style={{ justifyContent: "center" }}>
          {!isLast && (
            <button type="button" className="btn btn-ghost" onClick={finish}>
              Skip
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={next}>
            {isLast ? "Open Foodprint" : "Next"}
          </button>
        </div>
      </div>
    </main>
  );
}
