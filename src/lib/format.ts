export function localDateIso(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return localDateIso(date);
}

export function weekDates(anchor: string): string[] {
  const date = parseIsoDate(anchor);
  const weekday = date.getDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return localDateIso(day);
  });
}

export function dayTitle(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(parseIsoDate(iso));
}

export function pesos(cents: number | null): string {
  if (cents == null) return "";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Math.round(cents / 100));
}

export function authMessage(code: string | undefined, fallback: string): string {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "El correo o la contraseña no coinciden.";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Ese correo ya tiene una cuenta. Entrá con la contraseña.";
    case "PASSWORD_TOO_SHORT":
      return "La contraseña necesita al menos 8 caracteres.";
    case "PROVIDER_NOT_FOUND":
      return "Auth0 todavía no está conectado. Entrá con correo hasta cargarlo en Amplify.";
    case "invalid_join_code":
      return "Ese código no corresponde a un hogar.";
    case "missing_backend":
      return "La aplicación no tiene la dirección de la base de datos.";
    default:
      return fallback;
  }
}

export function errorText(
  error: { code?: string; message?: string; status?: number } | null,
  fallback: string,
): string {
  if (!error) return fallback;
  if (error.message?.includes("invalid_join_code")) return authMessage("invalid_join_code", fallback);
  if (error.status === 0) return "No se pudo llegar al servidor.";
  return authMessage(error.code, error.message || fallback);
}
