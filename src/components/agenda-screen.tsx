"use client";

import { useState } from "react";
import { backend } from "@/lib/backend";
import { addDays, dayTitle, localDateIso, weekDates } from "@/lib/format";
import { MEAL_TYPES, type MealType } from "@/lib/units";
import type { MealPlanEntry, Recipe } from "@/lib/types";

type AgendaScreenProps = {
  householdId: string;
  recipes: Recipe[];
  plan: MealPlanEntry[];
  onChanged: () => void;
};

export function AgendaScreen({ householdId, recipes, plan, onChanged }: AgendaScreenProps) {
  const [anchor, setAnchor] = useState(localDateIso());
  const [picking, setPicking] = useState<{ date: string; slot: MealType } | null>(null);
  const days = weekDates(anchor);
  const choices = recipes.filter((recipe) => recipe.status !== "archived");

  async function assign(recipe: Recipe) {
    if (!picking) return;
    const existing = plan.find((entry) => entry.plan_date === picking.date && entry.slot === picking.slot);
    const result = existing
      ? await backend().from("meal_plan_entries").update({ recipe_id: recipe.id, servings: recipe.servings }).eq("id", existing.id)
      : await backend().from("meal_plan_entries").insert({
          household_id: householdId,
          plan_date: picking.date,
          slot: picking.slot,
          recipe_id: recipe.id,
          servings: recipe.servings,
          outcome: "planned",
        });
    if (!result.error) {
      setPicking(null);
      onChanged();
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-6">
      <div className="flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">Agenda</h1>
        <div className="flex gap-2">
          <button className="min-h-11 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3" type="button" data-action="previous-week" data-entity="meal-plan" onClick={() => setAnchor(addDays(anchor, -7))}>
            Anterior
          </button>
          <button className="min-h-11 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3" type="button" data-action="next-week" data-entity="meal-plan" onClick={() => setAnchor(addDays(anchor, 7))}>
            Siguiente
          </button>
        </div>
      </div>
      {days.map((date) => (
        <section key={date} className="rounded-3xl bg-[var(--card)] p-4">
          <h2 className="capitalize">{dayTitle(date)}</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {MEAL_TYPES.map((meal) => {
              const entry = plan.find((item) => item.plan_date === date && item.slot === meal.value);
              const recipe = recipes.find((item) => item.id === entry?.recipe_id);
              return (
                <li key={meal.value} className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">{meal.label}</span>
                  <button
                    className="min-h-11 rounded-2xl px-3 text-right"
                    type="button"
                    data-action="assign-meal"
                    data-entity="meal"
                    data-row-id={entry?.id ?? `${date}-${meal.value}`}
                    onClick={() => setPicking({ date, slot: meal.value })}
                  >
                    {recipe?.title ?? "Elegir"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {picking ? (
        <div className="fixed inset-0 z-20 flex items-end bg-black/30" role="presentation">
          <div className="max-h-[70dvh] w-full overflow-auto rounded-t-3xl bg-[var(--paper)] p-5" role="dialog" aria-label="Elegir receta">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-[family-name:var(--font-display)] text-2xl">Elegir receta</p>
              <button type="button" data-action="close-meal-picker" data-entity="meal" onClick={() => setPicking(null)}>
                Cerrar
              </button>
            </div>
            <ul className="flex flex-col gap-2 pb-6">
              {choices.map((recipe) => (
                <li key={recipe.id}>
                  <button
                    className="min-h-12 w-full rounded-2xl bg-[var(--card)] px-4 text-left"
                    type="button"
                    data-action="select-meal-recipe"
                    data-entity="recipe"
                    data-row-id={recipe.id}
                    onClick={() => assign(recipe)}
                  >
                    {recipe.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
