import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SmartAgri AI — Smart Agriculture Assistant",
    short_name: "SmartAgri AI",
    description:
      "AI leaf disease diagnostics, precision NPK & dosage calculator, multilingual Agri Copilot, weather spray suitability, and live AGMARKNET mandi prices.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#070B0E",
    theme_color: "#059669",
    orientation: "portrait-primary",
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
