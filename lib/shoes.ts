export type Shoe = {
  id: string;
  name: string;
  brand: string;
  type: string;
  description: string;
  image: string;
  accent: string;
  stats: {
    edging: number;
    sensitivity: number;
    hooking: number;
    comfort: number;
  };
};

export const shoes: Shoe[] = [
  {
    id: "tenaya_indalo",
    name: "Tenaya Indalo",
    brand: "Tenaya",
    type: "Aggressive / Sensitive / Bouldering",
    description:
      "High-precision climbing shoe designed for modern bouldering, strong toe hooks, and maximum sensitivity with surprising comfort.",
    image: "/Tenaya.jpg",
    accent: "#38bdf8",
    stats: { edging: 88, sensitivity: 92, hooking: 94, comfort: 90 },
  },
  {
    id: "scarpa_instinct_vs",
    name: "Scarpa Instinct VS",
    brand: "Scarpa",
    type: "Aggressive / All-round / Bouldering",
    description:
      "Versatile high-performance shoe with excellent heel hooking and strong support for both indoor and outdoor bouldering.",
    image: "/ScarpaInstinct.jpg",
    accent: "#22d3ee",
    stats: { edging: 90, sensitivity: 82, hooking: 96, comfort: 78 },
  },
  {
    id: "lasportiva_katana",
    name: "La Sportiva Katana",
    brand: "La Sportiva",
    type: "Technical / All-round / Edging",
    description:
      "Supportive and precise shoe focused on edging performance and technical climbing on small footholds.",
    image: "/LaSportivaKatana.jpg",
    accent: "#fbbf24",
    stats: { edging: 96, sensitivity: 70, hooking: 72, comfort: 80 },
  },
  {
    id: "fiveten_hiangle",
    name: "Five Ten Hiangle",
    brand: "Five Ten",
    type: "Soft / Indoor / Bouldering",
    description:
      "Comfortable and sticky climbing shoe optimized for modern indoor climbing, smearing, and compression moves.",
    image: "/FiveTenHiangle.jpg",
    accent: "#4ade80",
    stats: { edging: 78, sensitivity: 90, hooking: 88, comfort: 86 },
  },
  {
    id: "lasportiva_solution",
    name: "La Sportiva Solution",
    brand: "La Sportiva",
    type: "Aggressive / Steep / Bouldering",
    description:
      "The reference shoe for steep terrain and heel hooking, with an aggressive downturn and locked-in fit built for overhangs.",
    image: "/LaSportivaSolution.jpg",
    accent: "#f97316",
    stats: { edging: 90, sensitivity: 80, hooking: 95, comfort: 68 },
  },
  {
    id: "lasportiva_skwama",
    name: "La Sportiva Skwama",
    brand: "La Sportiva",
    type: "Soft / Sensitive / All-round",
    description:
      "A soft, sensitive all-rounder that excels at smearing and hooking while staying comfortable enough for long sessions.",
    image: "/LaSportivaSkwama.jpg",
    accent: "#a78bfa",
    stats: { edging: 84, sensitivity: 90, hooking: 92, comfort: 82 },
  },
  {
    id: "scarpa_drago",
    name: "Scarpa Drago",
    brand: "Scarpa",
    type: "Ultra-soft / Sensitive / Bouldering",
    description:
      "An ultra-soft, maximum-sensitivity shoe made for modern indoor bouldering, volumes, and precise toe work.",
    image: "/ScarpaDrago.jpg",
    accent: "#ef4444",
    stats: { edging: 74, sensitivity: 96, hooking: 90, comfort: 76 },
  },
  {
    id: "tenaya_oasi",
    name: "Tenaya Oasi",
    brand: "Tenaya",
    type: "All-round / Comfortable / Performance",
    description:
      "A high-performance all-rounder that balances precision and power with the surprising comfort Tenaya is known for.",
    image: "/TenayaOasi.jpg",
    accent: "#14b8a6",
    stats: { edging: 86, sensitivity: 85, hooking: 84, comfort: 90 },
  },
];
