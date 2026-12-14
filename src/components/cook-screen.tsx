"use client";

import { useState } from "react";
import { backend } from "@/lib/backend";
import { unitLabel } from "@/lib/units";
import type { IngredientLine, Recipe } from "@/lib/types";

type CookScreenProps = {
  recipe: Recipe;
  ingredients: IngredientLine[];
  onClose: () => void;
  onFinished: () => void;
};

export function CookScreen({ recipe, ingredients, onClose, onFinished }: CookScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rating, setRating] = useState(recipe.rating ?? 0);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const steps = recipe.steps.length ? recipe.steps : ["No hay pasos cargados."];
  const finished = stepIndex >= steps.length;

  async function finish() {
    setPending(true);
    await backend()
      .from("recipes")
      .update({ rating: rating || null, status: recipe.status === "draft" ? "to-try" : recipe.status })
      .eq("id", recipe.id);
    if (note.trim()) {
      await backend().from("adjustments").insert({
        recipe_id: recipe.id,
        household_id: recipe.household_id,
        summary: note.trim(),
        applied: false,
      });
    }
    setPending(false);
    onFinished();
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-6">
      <button type="button" data-action="close-cooking" data-entity="recipe" data-row-id={recipe.id} onClick={onClose}>
        Salir
      </button>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">{recipe.title}</h1>
      {!finished && stepIndex === 0 ? (
        <ul className="mt-4 flex flex-col gap-2 text-[var(--ink)]">
          {ingredients.map((line) => (
            <li key={line.id}>
              {line.unit === "to-taste" ? unitLabel(line.unit) : `${line.quantity ?? ""} ${unitLabel(line.unit)}`.trim()} {line.name}
            </li>
          ))}
        </ul>
      ) : null}
      {finished ? (
        <div className="mt-8 flex flex-1 flex-col gap-4">
          <p className="text-lg">¿Qué tal salió?</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`min-h-12 min-w-12 rounded-2xl border ${rating >= star ? "bg-[var(--leaf)] text-white" : "bg-[var(--card)]"}`}
                type="button"
                data-action="rate-recipe"
                data-entity="recipe"
                data-row-id={recipe.id}
                onClick={() => setRating(star)}
              >
                {star}
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-1 text-sm">
            Ajuste para la próxima
            <textarea className="min-h-24 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Sin morrón, 10 minutos más…" />
          </label>
          <button className="mt-auto min-h-14 rounded-2xl bg-[var(--leaf)] text-lg text-white disabled:opacity-60" type="button" data-action="finish-cooking" data-entity="recipe" data-row-id={recipe.id} disabled={pending} onClick={finish}>
            Listo
          </button>
        </div>
      ) : (
        <div className="mt-8 flex flex-1 flex-col">
          <p className="text-sm text-[var(--muted)]">Paso {stepIndex + 1} de {steps.length}</p>
          <p className="mt-3 text-2xl leading-snug">{steps[stepIndex]}</p>
          <button
            className="mt-auto min-h-14 rounded-2xl bg-[var(--leaf)] text-lg text-white"
            type="button"
            data-action="next-step"
            data-entity="recipe"
            data-row-id={recipe.id}
            onClick={() => setStepIndex((current) => current + 1)}
          >
            {stepIndex === steps.length - 1 ? "Terminar" : "Siguiente"}
          </button>
        </div>
      )}
    </main>
  );
}
