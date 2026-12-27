import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Azuv (demonstração)",
    short_name: "Azuv",
    description: "Gestão simples para MEI. Versão de demonstração.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F9FF",
    theme_color: "#1247E0",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
