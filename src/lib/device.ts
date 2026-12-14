import type { DevicePlatform } from "@/lib/types";

const DEVICE_KEY = "vegetariana.deviceKey";
const PLANNING_KEY = "vegetariana.planningMode";

type NativeWindow = Window & {
  Capacitor?: { isNativePlatform?: () => boolean };
};

export function deviceKey(): string {
  const existing = localStorage.getItem(DEVICE_KEY);
  if (existing) return existing;
  const created = crypto.randomUUID();
  localStorage.setItem(DEVICE_KEY, created);
  return created;
}

export function devicePlatform(): DevicePlatform {
  const native = (window as NativeWindow).Capacitor;
  return native?.isNativePlatform?.() ? "apk" : "web";
}

export function deviceLabel(platform: DevicePlatform): string {
  return platform === "apk" ? "Aplicación Android" : "Navegador";
}

export function planningMode(): boolean {
  return localStorage.getItem(PLANNING_KEY) === "on";
}

export function setPlanningMode(enabled: boolean): void {
  localStorage.setItem(PLANNING_KEY, enabled ? "on" : "off");
}
