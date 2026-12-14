"use client";

import { useState } from "react";
import { backend } from "@/lib/backend";
import { setPlanningMode } from "@/lib/device";
import { errorText, pesos } from "@/lib/format";
import { nameKey } from "@/lib/units";
import type { Device, HouseholdData, TasteKind } from "@/lib/types";

type SettingsScreenProps = {
  data: HouseholdData;
  deviceKey: string;
  planning: boolean;
  onPlanning: (enabled: boolean) => void;
  onChanged: () => void;
  onSignedOut: () => void;
};

export function SettingsScreen({ data, deviceKey, planning, onPlanning, onChanged, onSignedOut }: SettingsScreenProps) {
  const [tasteName, setTasteName] = useState("");
  const [tasteKind, setTasteKind] = useState<TasteKind>("disliked");
  const [error, setError] = useState("");
  const owner = data.role === "owner";

  async function addTaste(event: React.FormEvent) {
    event.preventDefault();
    const name = tasteName.trim();
    if (!name) return;
    const result = await backend().from("taste_items").insert({
      household_id: data.household.id,
      kind: tasteKind,
      name,
      name_key: nameKey(name),
    });
    if (result.error) {
      setError(errorText(result.error, "Ese gusto ya estaba cargado."));
      return;
    }
    setTasteName("");
    setError("");
    onChanged();
  }

  async function removeTaste(id: string) {
    await backend().from("taste_items").delete().eq("id", id);
    onChanged();
  }

  async function setDeviceStatus(device: Device, status: "approved" | "revoked") {
    await backend().from("devices").update({ status }).eq("id", device.id);
    onChanged();
  }

  async function saveBudget(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const pesosValue = String(form.get("budget") ?? "").trim();
    const period = String(form.get("period") ?? "month");
    const cents = pesosValue ? Math.round(Number(pesosValue.replace(/\./g, "").replace(",", ".")) * 100) : null;
    await backend()
      .from("households")
      .update({ budget_cents: cents, budget_period: period, typical_minutes: Number(form.get("minutes")) || 30 })
      .eq("id", data.household.id);
    onChanged();
  }

  function exportBackup() {
    const recipes = data.recipes.map((recipe) => ({
      ...recipe,
      ingredients: data.ingredients.filter((line) => line.recipe_id === recipe.id),
      adjustments: data.adjustments.filter((item) => item.recipe_id === recipe.id),
    }));
    const file = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      household: data.household,
      tastes: data.tastes,
      recipes,
      mealPlan: data.plan,
    };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vegetariana.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-md flex-col gap-6 overflow-x-clip px-5 py-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">Ajustes</h1>
      <section className="rounded-3xl bg-[var(--card)] p-4">
        <h2 className="text-lg">{data.household.name}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">Código para otro teléfono</p>
        <p className="mt-1 break-all font-mono text-2xl tracking-widest">{data.household.join_code}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">Límite inicial: sin carnes ni pescados. Huevos y lácteos permitidos.</p>
      </section>
      <label className="flex min-h-12 min-w-0 items-center justify-between gap-3 rounded-3xl bg-[var(--card)] px-4">
        <span className="min-w-0">Modo planificación</span>
        <input
          className="shrink-0"
          type="checkbox"
          checked={planning}
          data-action="toggle-planning-mode"
          data-entity="settings"
          onChange={(event) => {
            setPlanningMode(event.target.checked);
            onPlanning(event.target.checked);
          }}
        />
      </label>
      {planning ? (
        <form className="flex flex-col gap-3 rounded-3xl bg-[var(--card)] p-4" onSubmit={saveBudget}>
          <h2>Presupuesto</h2>
          <p className="text-sm text-[var(--muted)]">Hoy está en {pesos(data.household.budget_cents) || "sin monto"}.</p>
          <label className="flex flex-col gap-1 text-sm">
            Pesos por período
            <input className="min-h-12 rounded-2xl border border-[var(--line)] px-4" name="budget" inputMode="numeric" placeholder="125000" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Período
            <select className="min-h-12 rounded-2xl border border-[var(--line)] px-3" name="period" defaultValue={data.household.budget_period}>
              <option value="week">Semana</option>
              <option value="month">Mes</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Minutos habituales
            <input className="min-h-12 rounded-2xl border border-[var(--line)] px-4" name="minutes" inputMode="numeric" defaultValue={data.household.typical_minutes} />
          </label>
          <button className="min-h-12 rounded-2xl bg-[var(--leaf)] text-white" type="submit" data-action="save-budget" data-entity="household" data-row-id={data.household.id}>
            Guardar
          </button>
        </form>
      ) : null}
      <form className="flex flex-col gap-3" onSubmit={addTaste}>
        <h2>Gustos</h2>
        <div className="grid min-w-0 gap-2">
          <select className="min-h-12 w-full min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3" value={tasteKind} onChange={(event) => setTasteKind(event.target.value as TasteKind)} aria-label="Tipo de gusto">
            <option value="excluded">Excluido</option>
            <option value="disliked">No le gusta</option>
            <option value="liked">Le gusta</option>
          </select>
          <input className="min-h-12 w-full min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4" value={tasteName} onChange={(event) => setTasteName(event.target.value)} placeholder="Berenjena" aria-label="Alimento" />
        </div>
        <button className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)]" type="submit" data-action="add-taste" data-entity="taste">
          Agregar
        </button>
        {error ? <p className="text-sm text-[var(--tomato)]">{error}</p> : null}
        <ul className="flex flex-col gap-2">
          {data.tastes.map((taste) => (
            <li key={taste.id} className="flex min-w-0 items-center justify-between gap-3" data-entity="taste" data-row-id={taste.id}>
              <span className="min-w-0 break-words">{taste.name}</span>
              <button className="shrink-0" type="button" data-action="remove-taste" data-entity="taste" data-row-id={taste.id} onClick={() => removeTaste(taste.id)}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      </form>
      <section className="flex flex-col gap-3">
        <h2>Aparatos</h2>
        <ul className="flex flex-col gap-2">
          {data.devices.map((device) => (
            <li key={device.id} className="rounded-3xl bg-[var(--card)] p-4" data-entity="device" data-row-id={device.id}>
              <p>{device.label}</p>
              <p className="break-words text-sm text-[var(--muted)]">
                {device.platform === "apk" ? "Android" : "Navegador"} · {device.status === "approved" ? "Aprobado" : device.status === "pending" ? "Pendiente" : "Revocado"}
                {device.device_key === deviceKey ? " · este aparato" : ""}
              </p>
              {owner && device.status !== "approved" ? (
                <button className="mt-2 min-h-11 rounded-2xl bg-[var(--leaf)] px-4 text-white" type="button" data-action="approve-device" data-entity="device" data-row-id={device.id} onClick={() => setDeviceStatus(device, "approved")}>
                  Aprobar
                </button>
              ) : null}
              {owner && device.status === "approved" && device.device_key !== deviceKey ? (
                <button className="mt-2 min-h-11 rounded-2xl border border-[var(--line)] px-4" type="button" data-action="revoke-device" data-entity="device" data-row-id={device.id} onClick={() => setDeviceStatus(device, "revoked")}>
                  Revocar
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      <button className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)]" type="button" data-action="export-backup" data-entity="household" onClick={exportBackup}>
        Exportar respaldo
      </button>
      <button
        className="min-h-12 rounded-2xl text-[var(--tomato)]"
        type="button"
        data-action="sign-out"
        data-entity="session"
        onClick={async () => {
          await backend().auth.signOut();
          onSignedOut();
        }}
      >
        Salir
      </button>
    </div>
  );
}
