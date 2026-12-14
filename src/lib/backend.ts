"use client";

import { createClient } from "@aws-amplifygen3/backend-client-js";

let client: ReturnType<typeof createClient> | undefined;

export function backendConfigured(): boolean {
  return Boolean(process.env.AMPLIFY_BACKEND_URL && process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY);
}

export function backend() {
  if (!client) {
    const url = process.env.AMPLIFY_BACKEND_URL;
    const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) {
      throw new Error("missing_backend");
    }
    client = createClient(url, key, {
      auth: { locale: "es", authMode: "token", sessionStore: "localStorage" },
    });
  }
  return client;
}

export function resetBackendClient(): void {
  client = undefined;
}
