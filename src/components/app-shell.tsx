"use client";

import { useCallback, useEffect, useState } from "react";
import { AuthScreen } from "@/components/auth-screen";
import { AgendaScreen } from "@/components/agenda-screen";
import { CookScreen } from "@/components/cook-screen";
import { DeviceScreen } from "@/components/device-screen";
import { HouseholdScreen } from "@/components/household-screen";
import { RecipeEditor } from "@/components/recipe-editor";
import { RecipesScreen } from "@/components/recipes-screen";
import { SettingsScreen } from "@/components/settings-screen";
import { TodayScreen } from "@/components/today-screen";
import { backend, backendConfigured, resetBackendClient } from "@/lib/backend";
import { deviceKey, deviceLabel, devicePlatform, planningMode } from "@/lib/device";
import { authMessage } from "@/lib/format";
import { loadHousehold, registerCurrentDevice } from "@/lib/household";
import type { DeviceRegistration, HouseholdData, Recipe } from "@/lib/types";

type Tab = "today" | "recipes" | "agenda" | "settings";
type Phase =
  | { name: "checking" }
  | { name: "offline" }
  | { name: "signed-out" }
  | { name: "setup" }
  | { name: "waiting" }
  | { name: "ready" };

export function AppShell() {
  const [phase, setPhase] = useState<Phase>({ name: "checking" });
  const [data, setData] = useState<HouseholdData | null>(null);
  const [tab, setTab] = useState<Tab>("today");
  const [editing, setEditing] = useState<Recipe | null | "new">(null);
  const [cooking, setCooking] = useState<Recipe | null>(null);
  const [planning, setPlanning] = useState(false);
  const platform = typeof window === "undefined" ? "web" : devicePlatform();

  const refresh = useCallback(async (registration?: DeviceRegistration) => {
    const key = deviceKey();
    const currentPlatform = devicePlatform();
    const session = registration
      ? registration
      : await registerCurrentDevice(key, deviceLabel(currentPlatform), currentPlatform);
    if (!session.household_id || !session.role || !session.status) {
      setData(null);
      setPhase({ name: "setup" });
      return;
    }
    if (session.status !== "approved") {
      setData(null);
      setPhase({ name: "waiting" });
      return;
    }
    const loaded = await loadHousehold(session.household_id, session.role, session.status);
    setData(loaded);
    setPhase({ name: "ready" });
  }, []);

  useEffect(() => {
    setPlanning(planningMode());
    if (!backendConfigured()) {
      setPhase({ name: "offline" });
      return;
    }
    let active = true;
    backend()
      .auth.getSession()
      .then(async ({ data: sessionData, error }) => {
        if (!active) return;
        if (error || !sessionData.session) {
          setPhase({ name: "signed-out" });
          return;
        }
        await refresh();
      })
      .catch(() => {
        if (active) setPhase({ name: "signed-out" });
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  if (phase.name === "checking") {
    return <main className="grid min-h-dvh place-items-center text-[var(--muted)]">Revisando la sesión…</main>;
  }
  if (phase.name === "offline") {
    return <main className="mx-auto max-w-md px-5 py-10 text-[var(--muted)]">{authMessage("missing_backend", "")}</main>;
  }
  if (phase.name === "signed-out") {
    return (
      <AuthScreen
        onSignedIn={() => {
          refresh().catch(() => setPhase({ name: "setup" }));
        }}
      />
    );
  }
  if (phase.name === "setup") {
    return (
      <HouseholdScreen
        deviceKey={deviceKey()}
        platform={platform}
        onReady={(registration) => {
          refresh(registration).catch(() => setPhase({ name: "waiting" }));
        }}
      />
    );
  }
  if (phase.name === "waiting") return <DeviceScreen platform={platform} />;
  if (!data) return <main className="grid min-h-dvh place-items-center text-[var(--muted)]">Cargando el hogar…</main>;

  if (cooking) {
    const ingredients = data.ingredients.filter((line) => line.recipe_id === cooking.id);
    return (
      <CookScreen
        recipe={cooking}
        ingredients={ingredients}
        onClose={() => setCooking(null)}
        onFinished={() => {
          setCooking(null);
          refresh().catch(() => undefined);
        }}
      />
    );
  }

  if (editing !== null) {
    const recipe = editing === "new" ? null : editing;
    return (
      <RecipeEditor
        householdId={data.household.id}
        recipe={recipe}
        ingredients={recipe ? data.ingredients.filter((line) => line.recipe_id === recipe.id) : []}
        tastes={data.tastes}
        knownNames={[...data.ingredients.map((line) => line.name), ...data.tastes.map((taste) => taste.name)]}
        defaultServings={data.household.default_servings}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          refresh().catch(() => undefined);
        }}
      />
    );
  }

  return (
    <div className="min-h-dvh w-full max-w-full pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]">
      {tab === "today" ? (
        <TodayScreen
          recipes={data.recipes}
          plan={data.plan}
          onCook={setCooking}
          onOpenRecipes={() => setTab("recipes")}
        />
      ) : null}
      {tab === "recipes" ? (
        <RecipesScreen
          recipes={data.recipes}
          ingredients={data.ingredients}
          onOpen={(recipe) => setEditing(recipe)}
          onCreate={() => setEditing("new")}
          onCook={setCooking}
        />
      ) : null}
      {tab === "agenda" ? (
        <AgendaScreen
          householdId={data.household.id}
          recipes={data.recipes}
          plan={data.plan}
          onChanged={() => {
            refresh().catch(() => undefined);
          }}
        />
      ) : null}
      {tab === "settings" ? (
        <SettingsScreen
          data={data}
          deviceKey={deviceKey()}
          planning={planning}
          onPlanning={setPlanning}
          onChanged={() => {
            refresh().catch(() => undefined);
          }}
          onSignedOut={() => {
            resetBackendClient();
            setData(null);
            setPhase({ name: "signed-out" });
          }}
        />
      ) : null}
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--line)] bg-[var(--paper)] px-2 pb-[env(safe-area-inset-bottom)]" aria-label="Secciones">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {(
            [
              ["today", "Hoy"],
              ["recipes", "Recetas"],
              ["agenda", "Agenda"],
              ["settings", "Ajustes"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`min-h-14 text-sm ${tab === value ? "text-[var(--leaf-dark)]" : "text-[var(--muted)]"}`}
              type="button"
              data-action="open-section"
              data-entity="navigation"
              onClick={() => setTab(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
