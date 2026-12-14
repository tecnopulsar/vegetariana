import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vegetariana",
    short_name: "Vegetariana",
    description: "Recetas del hogar, listas para cuando haya tiempo.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3eee4",
    theme_color: "#2b6248",
    lang: "es",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
