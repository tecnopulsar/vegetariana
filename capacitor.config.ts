import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl =
  process.env.CAPACITOR_SERVER_URL ?? "https://preview-jbgq--vegetariana.amplify.app";

const config: CapacitorConfig = {
  appId: "com.vegetariana.app",
  appName: "Vegetariana",
  webDir: "capacitor-www",
  server: serverUrl
    ? {
        url: serverUrl,
        androidScheme: "https",
        cleartext: false,
      }
    : undefined,
};

export default config;
