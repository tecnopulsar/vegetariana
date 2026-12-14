"use client";

import { useState } from "react";
import { backend } from "@/lib/backend";
import { errorText } from "@/lib/format";

type AuthScreenProps = {
  onSignedIn: () => void;
};

export function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submitEmail(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const result =
      mode === "sign-up"
        ? await backend().auth.signUp.email({
            email: email.trim(),
            password,
            name: name.trim() || "Casa",
            callbackURL: window.location.origin,
          })
        : await backend().auth.signIn.email({ email: email.trim(), password });
    setPending(false);
    if (result.error || !result.data?.session) {
      setError(errorText(result.error, "No se pudo entrar."));
      return;
    }
    onSignedIn();
  }

  async function signInWithAuth0() {
    setPending(true);
    setError("");
    const result = await backend().auth.signIn.oauth2({
      providerId: "auth0",
      callbackURL: window.location.origin,
    });
    if (result.data?.url) {
      window.location.assign(result.data.url);
      return;
    }
    setPending(false);
    if (result.error) setError(errorText(result.error, "Auth0 no respondió."));
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-end px-5 py-8">
      <p className="font-[family-name:var(--font-display)] text-4xl leading-tight text-[var(--leaf-dark)]">
        Vegetariana
      </p>
      <p className="mt-3 text-[var(--muted)]">
        Las recetas del hogar, cortas y listas para cuando haya un rato.
      </p>
      <form className="mt-8 flex flex-col gap-3" onSubmit={submitEmail}>
        {mode === "sign-up" ? (
          <label className="flex flex-col gap-1 text-sm">
            Nombre
            <input
              className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
        ) : null}
        <label className="flex flex-col gap-1 text-sm">
          Correo
          <input
            className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Contraseña
          <input
            className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            minLength={8}
            required
          />
        </label>
        {error ? <p className="text-sm text-[var(--tomato)]">{error}</p> : null}
        <button
          className="min-h-12 rounded-2xl bg-[var(--leaf)] px-4 text-white disabled:opacity-60"
          type="submit"
          data-action={mode === "sign-up" ? "sign-up" : "sign-in"}
          data-entity="session"
          disabled={pending}
        >
          {mode === "sign-up" ? "Crear cuenta" : "Entrar"}
        </button>
      </form>
      <button
        className="mt-3 min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4"
        type="button"
        data-action="sign-in-auth0"
        data-entity="session"
        disabled={pending}
        onClick={signInWithAuth0}
      >
        Continuar con Auth0
      </button>
      <button
        className="mt-4 text-sm text-[var(--leaf-dark)] underline-offset-4 hover:underline"
        type="button"
        data-action="toggle-auth-mode"
        data-entity="session"
        onClick={() => {
          setMode(mode === "sign-in" ? "sign-up" : "sign-in");
          setError("");
        }}
      >
        {mode === "sign-in" ? "Crear una cuenta nueva" : "Ya tengo cuenta"}
      </button>
    </main>
  );
}
