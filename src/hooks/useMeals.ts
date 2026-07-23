"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { MealEntry } from "@/lib/types";
import {
  addMeal,
  clearMeals,
  loadMeals,
  removeMeal,
  saveMeals,
  seedDemoMeals,
} from "@/lib/storage";

let listeners: Array<() => void> = [];

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners = [...listeners, listener];
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function getSnapshot(): MealEntry[] {
  return loadMeals();
}

function getServerSnapshot(): MealEntry[] {
  return [];
}

function subscribeReady() {
  return () => {};
}

function getClientReady() {
  return true;
}

function getServerReady() {
  return false;
}

export function useMeals() {
  const meals = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribeReady, getClientReady, getServerReady);

  const refresh = useCallback(() => emit(), []);

  const logMeal = useCallback((entry: Omit<MealEntry, "id" | "createdAt">) => {
    addMeal(entry);
    emit();
  }, []);

  const deleteMeal = useCallback((id: string) => {
    removeMeal(id);
    emit();
  }, []);

  const reset = useCallback(() => {
    clearMeals();
    emit();
  }, []);

  const loadDemo = useCallback(() => {
    seedDemoMeals();
    emit();
  }, []);

  const replaceAll = useCallback((next: MealEntry[]) => {
    saveMeals(next);
    emit();
  }, []);

  return { meals, ready, refresh, logMeal, deleteMeal, reset, loadDemo, replaceAll };
}
