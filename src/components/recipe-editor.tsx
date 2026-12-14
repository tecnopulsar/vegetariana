"use client";

import { useMemo, useState } from "react";
import { backend } from "@/lib/backend";
import { errorText } from "@/lib/format";
import { MEAL_TYPES, RECIPE_STATUSES, UNITS, nameKey, parseQuantity, type MealType, type RecipeStatus, type Unit } from "@/lib/units";
import type { IngredientLine, ProfileMatch, Recipe, TasteItem } from "@/lib/types";

type DraftLine = {
  key: string;
  quantity: string;
  unit: Unit;
  name: string;
  optional: boolean;
};

type RecipeEditorProps = {
  householdId: string;
  recipe: Recipe | null;
  ingredients: IngredientLine[];
  tastes: TasteItem[];
  knownNames: string[];
  defaultServings: number;
  onClose: () => void;
  onSaved: () => void;
};

function matchFor(foodName: string, tastes: TasteItem[]): ProfileMatch {
  const key = nameKey(foodName);
  if (!key) return "unknown";
  if (tastes.some((item) => item.name_key === key && item.kind !== "liked")) return "adapt";
  if (tastes.some((item) => item.name_key === key)) return "compatible";
  return "unknown";
}

function emptyLine(): DraftLine {
  return { key: crypto.randomUUID(), quantity: "", unit: "g", name: "", optional: false };
}

export function RecipeEditor({
  householdId,
  recipe,
  ingredients,
  tastes,
  knownNames,
  defaultServings,
  onClose,
  onSaved,
}: RecipeEditorProps) {
  const [title, setTitle] = useState(recipe?.title ?? "");
  const [mealType, setMealType] = useState<MealType>(recipe?.meal_type ?? "dinner");
  const [servings, setServings] = useState(String(recipe?.servings ?? defaultServings));
  const [totalMinutes, setTotalMinutes] = useState(recipe?.total_minutes ? String(recipe.total_minutes) : "");
  const [status, setStatus] = useState<RecipeStatus>(recipe?.status ?? "to-try");
  const [steps, setSteps] = useState<string[]>(recipe?.steps.length ? recipe.steps : [""]);
  const [lines, setLines] = useState<DraftLine[]>(
    ingredients.length
      ? ingredients
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((line) => ({
            key: line.id,
            quantity: line.quantity == null ? "" : String(line.quantity).replace(".", ","),
            unit: line.unit,
            name: line.name,
            optional: line.optional,
          }))
      : [emptyLine()],
  );
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const suggestions = useMemo(() => Array.from(new Set(knownNames)).sort((a, b) => a.localeCompare(b, "es")), [knownNames]);

  function updateLine(key: string, patch: Partial<DraftLine>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const cleanSteps = steps.map((step) => step.trim()).filter(Boolean);
    const cleanLines = lines.filter((line) => line.name.trim());
    if (!title.trim() || cleanSteps.length === 0 || cleanLines.length === 0) {
      setError("Hace falta un nombre, al menos un ingrediente y un paso.");
      return;
    }
    setPending(true);
    setError("");
    const payload = {
      household_id: householdId,
      title: title.trim(),
      meal_type: mealType,
      servings: Math.max(1, Number(servings) || 1),
      total_minutes: totalMinutes.trim() ? Number(totalMinutes) : null,
      prep_minutes: null,
      cook_minutes: null,
      steps: cleanSteps,
      status,
      source_kind: recipe?.source_kind ?? "manual",
    };
    const saved = recipe
      ? await backend().from("recipes").update(payload).eq("id", recipe.id).select("id").single()
      : await backend().from("recipes").insert(payload).select("id").single();
    if (saved.error || !saved.data) {
      setPending(false);
      setError(errorText(saved.error, "No se pudo guardar la receta."));
      return;
    }
    const recipeId = saved.data.id as string;
    if (recipe) {
      const removed = await backend().from("ingredient_lines").delete().eq("recipe_id", recipe.id);
      if (removed.error) {
        setPending(false);
        setError(errorText(removed.error, "No se pudieron actualizar los ingredientes."));
        return;
      }
    }
    const inserted = await backend().from("ingredient_lines").insert(
      cleanLines.map((line, index) => ({
        recipe_id: recipeId,
        household_id: householdId,
        position: index,
        quantity: line.unit === "to-taste" ? null : parseQuantity(line.quantity),
        unit: line.unit,
        name: line.name.trim(),
        name_key: nameKey(line.name),
        optional: line.optional,
        profile_match: matchFor(line.name, tastes),
        unit_needs_review: false,
      })),
    );
    setPending(false);
    if (inserted.error) {
      setError(errorText(inserted.error, "La ficha se guardó, pero falló un ingrediente."));
      return;
    }
    onSaved();
  }

  return (
    <form className="mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-6 pb-28" onSubmit={save}>
      <div className="flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">
          {recipe ? "Editar ficha" : "Nueva ficha"}
        </h1>
        <button type="button" data-action="close-recipe" data-entity="recipe" onClick={onClose}>
          Cerrar
        </button>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Nombre
        <input className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4" value={title} onChange={(event) => setTitle(event.target.value)} required />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Comida
          <select className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3" value={mealType} onChange={(event) => setMealType(event.target.value as MealType)}>
            {MEAL_TYPES.map((meal) => (
              <option key={meal.value} value={meal.value}>{meal.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Minutos
          <input className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4" inputMode="numeric" value={totalMinutes} onChange={(event) => setTotalMinutes(event.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Porciones
          <input className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4" inputMode="numeric" value={servings} onChange={(event) => setServings(event.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Estado
          <select className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3" value={status} onChange={(event) => setStatus(event.target.value as RecipeStatus)}>
            {RECIPE_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm">Ingredientes</legend>
        {lines.map((line) => (
          <div key={line.key} className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,4.5rem)_minmax(0,6.5rem)_minmax(0,1fr)]" data-entity="ingredient" data-row-id={line.key}>
            <input
              className="min-h-12 w-full min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3"
              inputMode="decimal"
              placeholder="Cant."
              aria-label="Cantidad"
              value={line.quantity}
              disabled={line.unit === "to-taste"}
              onChange={(event) => updateLine(line.key, { quantity: event.target.value })}
            />
            <select
              className="min-h-12 w-full min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-2"
              aria-label="Unidad"
              value={line.unit}
              data-action="set-ingredient-unit"
              data-entity="ingredient"
              data-row-id={line.key}
              onChange={(event) => updateLine(line.key, { unit: event.target.value as Unit })}
            >
              {UNITS.map((unit) => (
                <option key={unit.value} value={unit.value}>{unit.label}</option>
              ))}
            </select>
            <input
              className="min-h-12 w-full min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3"
              placeholder="Ingrediente"
              aria-label="Ingrediente"
              list="known-ingredients"
              value={line.name}
              onChange={(event) => updateLine(line.key, { name: event.target.value })}
            />
          </div>
        ))}
        <datalist id="known-ingredients">
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <button
          className="min-h-12 rounded-2xl border border-dashed border-[var(--line)]"
          type="button"
          data-action="add-ingredient"
          data-entity="ingredient"
          onClick={() => setLines((current) => [...current, emptyLine()])}
        >
          Sumar ingrediente
        </button>
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm">Pasos</legend>
        {steps.map((step, index) => (
          <textarea
            key={index}
            className="min-h-20 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3"
            aria-label={`Paso ${index + 1}`}
            value={step}
            onChange={(event) => setSteps((current) => current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
          />
        ))}
        <button
          className="min-h-12 rounded-2xl border border-dashed border-[var(--line)]"
          type="button"
          data-action="add-step"
          data-entity="recipe"
          onClick={() => setSteps((current) => [...current, ""])}
        >
          Sumar paso
        </button>
      </fieldset>
      {error ? <p className="text-sm text-[var(--tomato)]">{error}</p> : null}
      <button
        className="min-h-12 rounded-2xl bg-[var(--leaf)] px-4 text-white disabled:opacity-60"
        type="submit"
        data-action="save-recipe"
        data-entity="recipe"
        data-row-id={recipe?.id}
        disabled={pending}
      >
        Guardar ficha
      </button>
    </form>
  );
}
