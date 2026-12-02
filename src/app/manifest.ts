import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Formación&cia",
    short_name: "Formación&cia",
    description:
      "Comunidad tech, prácticas junior y formación aplicada en IA en Valdemorillo y la Sierra Oeste de Madrid.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8f2",
    theme_color: "#071a30",
    lang: "es-ES",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
