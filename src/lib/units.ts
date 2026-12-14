export const UNITS = [
  { value: "g", label: "g" },
  { value: "kg", label: "kg" },
  { value: "ml", label: "ml" },
  { value: "l", label: "l" },
  { value: "unit", label: "unidad" },
  { value: "tbsp", label: "cda" },
  { value: "tsp", label: "cdita" },
  { value: "cup", label: "taza" },
  { value: "to-taste", label: "a gusto" },
] as const;

export type Unit = (typeof UNITS)[number]["value"];

export const MEAL_TYPES = [
  { value: "breakfast", label: "Desayuno" },
  { value: "lunch", label: "Almuerzo" },
  { value: "dinner", label: "Cena" },
  { value: "snack", label: "Colación" },
] as const;

export type MealType = (typeof MEAL_TYPES)[number]["value"];

export const RECIPE_STATUSES = [
  { value: "draft", label: "Borrador" },
  { value: "to-try", label: "Para probar" },
  { value: "staple", label: "Habitual" },
  { value: "archived", label: "Archivada" },
] as const;

export type RecipeStatus = (typeof RECIPE_STATUSES)[number]["value"];

export function unitLabel(unit: string): string {
  return UNITS.find((item) => item.value === unit)?.label ?? unit;
}

export function mealLabel(meal: string): string {
  return MEAL_TYPES.find((item) => item.value === meal)?.label ?? meal;
}

export function statusLabel(status: string): string {
  return RECIPE_STATUSES.find((item) => item.value === status)?.label ?? status;
}

export function nameKey(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
}

export function parseQuantity(value: string): number | null {
  const trimmed = value.trim().replace(",", ".");
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}
