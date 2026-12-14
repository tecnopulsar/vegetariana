"use client";

import { useMemo, useState } from "react";
import { mealLabel, nameKey, statusLabel } from "@/lib/units";
import type { IngredientLine, Recipe } from "@/lib/types";

type RecipesScreenProps = {
  recipes: Recipe[];
  ingredients: IngredientLine[];
  onOpen: (recipe: Recipe) => void;
  onCreate: () => void;
  onCook: (recipe: Recipe) => void;
};

export function RecipesScreen({ recipes, ingredients, onOpen, onCreate, onCook }: RecipesScreenProps) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const needle = nameKey(query);
    return recipes
      .filter((recipe) => recipe.status !== "archived")
      .filter((recipe) => {
        if (!needle) return true;
        if (nameKey(recipe.title).includes(needle)) return true;
        return ingredients.some((line) => line.recipe_id === recipe.id && line.name_key.includes(needle));
      })
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.title.localeCompare(b.title, "es"));
  }, [ingredients, query, recipes]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-6">
      <div className="flex items-end justify-between gap-3">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">Recetas</h1>
        <button
          className="min-h-12 rounded-2xl bg-[var(--leaf)] px-4 text-white"
          type="button"
          data-action="create-recipe"
          data-entity="recipe"
          onClick={onCreate}
        >
          Nueva
        </button>
      </div>
      <input
        className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4"
        placeholder="Buscar por nombre o ingrediente"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Buscar recetas"
      />
      {visible.length === 0 ? (
        <p className="text-[var(--muted)]">Todavía no hay fichas con esa búsqueda.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((recipe) => (
            <li key={recipe.id} className="rounded-3xl bg-[var(--card)] p-4 shadow-[0_1px_0_var(--line)]" data-entity="recipe" data-row-id={recipe.id}>
              <button className="w-full text-left" type="button" data-action="open-recipe" data-entity="recipe" data-row-id={recipe.id} onClick={() => onOpen(recipe)}>
                <span className="block text-lg">{recipe.title}</span>
                <span className="mt-1 block text-sm text-[var(--muted)]">
                  {mealLabel(recipe.meal_type)}
                  {recipe.total_minutes ? ` · ${recipe.total_minutes} min` : ""}
                  {recipe.favorite ? " · Favorita" : ""}
                  {recipe.rating ? ` · ${recipe.rating}★` : ""}
                  {` · ${statusLabel(recipe.status)}`}
                </span>
              </button>
              <button
                className="mt-3 min-h-11 rounded-2xl border border-[var(--line)] px-4"
                type="button"
                data-action="cook-recipe"
                data-entity="recipe"
                data-row-id={recipe.id}
                onClick={() => onCook(recipe)}
              >
                Cocinar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
