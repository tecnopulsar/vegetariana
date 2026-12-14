"use client";

import { useState } from "react";
import { createHousehold, joinHousehold } from "@/lib/household";
import { errorText } from "@/lib/format";
import type { DevicePlatform, DeviceRegistration } from "@/lib/types";

type HouseholdScreenProps = {
  deviceKey: string;
  platform: DevicePlatform;
  onReady: (registration: DeviceRegistration) => void;
};

export function HouseholdScreen({ deviceKey, platform, onReady }: HouseholdScreenProps) {
  const [name, setName] = useState("Casa");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const label = platform === "apk" ? "Aplicación Android" : "Navegador";

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      onReady(await createHousehold(name, deviceKey, label, platform));
    } catch (cause) {
      setError(errorText(cause as { message?: string }, "No se pudo crear el hogar."));
      setPending(false);
    }
  }

  async function join(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      onReady(await joinHousehold(code, deviceKey, label, platform));
    } catch (cause) {
      setError(errorText(cause as { message?: string }, "No se pudo entrar al hogar."));
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-5 py-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">El hogar</h1>
        <p className="mt-2 text-[var(--muted)]">
          Quien planifica crea la casa. Ella entra con el código, y este aparato queda para aprobar.
        </p>
      </div>
      <form className="flex flex-col gap-3" onSubmit={create}>
        <label className="flex flex-col gap-1 text-sm">
          Nombre del hogar
          <input
            className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <button
          className="min-h-12 rounded-2xl bg-[var(--leaf)] px-4 text-white disabled:opacity-60"
          type="submit"
          data-action="create-household"
          data-entity="household"
          disabled={pending}
        >
          Crear el hogar
        </button>
      </form>
      <form className="flex flex-col gap-3" onSubmit={join}>
        <label className="flex flex-col gap-1 text-sm">
          Código para sumarse
          <input
            className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 uppercase"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            autoCapitalize="characters"
            required
          />
        </label>
        <button
          className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 disabled:opacity-60"
          type="submit"
          data-action="join-household"
          data-entity="household"
          disabled={pending}
        >
          Entrar con el código
        </button>
      </form>
      {error ? <p className="text-sm text-[var(--tomato)]">{error}</p> : null}
    </main>
  );
}
