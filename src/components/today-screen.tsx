"use client";

import { useState } from "react";
import { dayTitle, localDateIso } from "@/lib/format";
import { MEAL_TYPES } from "@/lib/units";
import type { MealPlanEntry, Recipe } from "@/lib/types";

type TodayScreenProps = {
  recipes: Recipe[];
  plan: MealPlanEntry[];
  onCook: (recipe: Recipe) => void;
  onOpenRecipes: () => void;
};

export function TodayScreen({ recipes, plan, onCook, onOpenRecipes }: TodayScreenProps) {
  const today = localDateIso();
  const [minutes, setMinutes] = useState<number | null>(null);
  const slots = MEAL_TYPES.map((meal) => ({
    ...meal,
    entry: plan.find((item) => item.plan_date === today && item.slot === meal.value),
  }));
  const suggestions = recipes.filter((recipe) => {
    if (recipe.status === "archived" || recipe.status === "draft") return false;
    if (minutes == null) return false;
    return (recipe.total_minutes ?? minutes) <= minutes && (recipe.favorite || recipe.status === "staple" || recipe.rating != null);
  });

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-6">
      <div>
        <p className="text-sm uppercase tracking-wide text-[var(--muted)]">Hoy</p>
        <h1 className="font-[family-name:var(--font-display)] text-3xl capitalize text-[var(--leaf-dark)]">{dayTitle(today)}</h1>
      </div>
      <div className="flex gap-2">
        {[15, 30, 60].map((option) => (
          <button
            key={option}
            className={`min-h-12 flex-1 rounded-2xl border px-2 ${minutes === option ? "border-[var(--leaf)] bg-[var(--leaf)] text-white" : "border-[var(--line)] bg-[var(--card)]"}`}
            type="button"
            data-action="filter-by-minutes"
            data-entity="recipe"
            onClick={() => setMinutes(minutes === option ? null : option)}
          >
            {option} min
          </button>
        ))}
      </div>
      {minutes != null ? (
        suggestions.length === 0 ? (
          <p className="text-[var(--muted)]">No hay habituales ni favoritas en ese tiempo. Cargá una ficha con los minutos.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {suggestions.map((recipe) => (
              <li key={recipe.id}>
                <button
                  className="min-h-12 w-full rounded-2xl bg-[var(--card)] px-4 text-left"
                  type="button"
                  data-action="cook-recipe"
                  data-entity="recipe"
                  data-row-id={recipe.id}
                  onClick={() => onCook(recipe)}
                >
                  {recipe.title}
                  <span className="mt-1 block text-sm text-[var(--muted)]">{recipe.total_minutes ?? "sin"} min</span>
                </button>
              </li>
            ))}
          </ul>
        )
      ) : null}
      <ul className="flex flex-col gap-3">
        {slots.map((slot) => {
          const recipe = recipes.find((item) => item.id === slot.entry?.recipe_id);
          return (
            <li key={slot.value} className="rounded-3xl bg-[var(--card)] p-4">
              <p className="text-sm text-[var(--muted)]">{slot.label}</p>
              {recipe ? (
                <button
                  className="mt-1 text-left text-lg"
                  type="button"
                  data-action="cook-recipe"
                  data-entity="meal"
                  data-row-id={slot.entry?.id}
                  onClick={() => onCook(recipe)}
                >
                  {recipe.title}
                </button>
              ) : (
                <button className="mt-1 text-left text-[var(--muted)]" type="button" data-action="browse-recipes" data-entity="recipe" onClick={onOpenRecipes}>
                  Sin comida. Elegir una receta.
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
