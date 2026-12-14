import type { MealType, RecipeStatus, Unit } from "@/lib/units";

export type Household = {
  id: string;
  name: string;
  join_code: string;
  owner_id: string;
  diet_boundary: string;
  typical_minutes: number;
  default_servings: number;
  budget_cents: number | null;
  budget_period: "week" | "month";
};

export type MemberRole = "owner" | "member";
export type DeviceStatus = "pending" | "approved" | "revoked";
export type DevicePlatform = "web" | "apk";

export type Device = {
  id: string;
  household_id: string;
  user_id: string;
  device_key: string;
  label: string;
  platform: DevicePlatform;
  status: DeviceStatus;
  created_at: string;
};

export type TasteKind = "excluded" | "disliked" | "liked";

export type TasteItem = {
  id: string;
  household_id: string;
  kind: TasteKind;
  name: string;
  name_key: string;
};

export type ProfileMatch = "compatible" | "adapt" | "unknown";

export type IngredientLine = {
  id: string;
  recipe_id: string;
  household_id: string;
  position: number;
  quantity: number | null;
  unit: Unit;
  name: string;
  name_key: string;
  optional: boolean;
  profile_match: ProfileMatch;
  unit_needs_review: boolean;
  note: string | null;
};

export type Adjustment = {
  id: string;
  recipe_id: string;
  household_id: string;
  summary: string;
  applied: boolean;
  created_at: string;
};

export type Recipe = {
  id: string;
  household_id: string;
  title: string;
  meal_type: MealType;
  servings: number;
  prep_minutes: number | null;
  cook_minutes: number | null;
  total_minutes: number | null;
  steps: string[];
  equipment: string[];
  plate_tags: string[];
  adaptation_note: string | null;
  status: RecipeStatus;
  rating: number | null;
  favorite: boolean;
  source_kind: "paste" | "url" | "manual";
  source_url: string | null;
  source_snapshot: string | null;
  created_at: string;
  updated_at: string;
};

export type MealPlanEntry = {
  id: string;
  household_id: string;
  plan_date: string;
  slot: MealType;
  recipe_id: string;
  servings: number;
  outcome: "planned" | "cooked" | "skipped";
};

export type DeviceRegistration = {
  household_id: string | null;
  role?: MemberRole;
  status?: DeviceStatus;
  join_code?: string;
};

export type HouseholdData = {
  household: Household;
  role: MemberRole;
  deviceStatus: DeviceStatus;
  devices: Device[];
  tastes: TasteItem[];
  recipes: Recipe[];
  ingredients: IngredientLine[];
  adjustments: Adjustment[];
  plan: MealPlanEntry[];
};
