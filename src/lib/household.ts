import { backend } from "@/lib/backend";
import type {
  Adjustment,
  Device,
  DeviceRegistration,
  Household,
  HouseholdData,
  IngredientLine,
  MealPlanEntry,
  MemberRole,
  Recipe,
  TasteItem,
} from "@/lib/types";

type Rows<T> = { data: T[] | null; error: { code?: string; message?: string; status?: number } | null };

async function rows<T>(query: PromiseLike<Rows<T>>): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function registerCurrentDevice(
  deviceKey: string,
  label: string,
  platform: "web" | "apk",
): Promise<DeviceRegistration> {
  const { data, error } = await backend().rpc("register_device", {
    device_key: deviceKey,
    device_label: label,
    device_platform: platform,
  });
  if (error) throw error;
  return data as DeviceRegistration;
}

export async function createHousehold(
  name: string,
  deviceKey: string,
  label: string,
  platform: "web" | "apk",
): Promise<DeviceRegistration> {
  const { data, error } = await backend().rpc("create_household", {
    household_name: name,
    device_key: deviceKey,
    device_label: label,
    device_platform: platform,
  });
  if (error) throw error;
  return data as DeviceRegistration;
}

export async function joinHousehold(
  code: string,
  deviceKey: string,
  label: string,
  platform: "web" | "apk",
): Promise<DeviceRegistration> {
  const { data, error } = await backend().rpc("join_household", {
    code,
    device_key: deviceKey,
    device_label: label,
    device_platform: platform,
  });
  if (error) throw error;
  return data as DeviceRegistration;
}

export async function loadHousehold(householdId: string, role: MemberRole, deviceStatus: HouseholdData["deviceStatus"]): Promise<HouseholdData> {
  const client = backend();
  const [households, devices, tastes, recipes, ingredients, adjustments, plan] = await Promise.all([
    rows<Household>(client.from("households").select("*").eq("id", householdId)),
    rows<Device>(client.from("devices").select("*").eq("household_id", householdId).order("created_at")),
    rows<TasteItem>(client.from("taste_items").select("*").eq("household_id", householdId).order("name")),
    rows<Recipe>(client.from("recipes").select("*").eq("household_id", householdId).order("title")),
    rows<IngredientLine>(client.from("ingredient_lines").select("*").eq("household_id", householdId).order("position")),
    rows<Adjustment>(client.from("adjustments").select("*").eq("household_id", householdId).order("created_at", { ascending: false })),
    rows<MealPlanEntry>(client.from("meal_plan_entries").select("*").eq("household_id", householdId)),
  ]);
  const household = households[0];
  if (!household) throw new Error("missing_household");
  return { household, role, deviceStatus, devices, tastes, recipes, ingredients, adjustments, plan };
}
