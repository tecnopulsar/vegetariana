type DeviceScreenProps = {
  platform: "web" | "apk";
};

export function DeviceScreen({ platform }: DeviceScreenProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--leaf-dark)]">
        Este aparato espera aprobación
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        {platform === "apk" ? "La aplicación Android" : "Este navegador"} ya pidió entrar al hogar. Quien
        planifica lo aprueba en Ajustes, desde un aparato que ya esté autorizado.
      </p>
    </main>
  );
}
