export const PALETTE_STORAGE_KEY = "lp_palette";

export const PALETTE_IDS = [
  "now",
  "scene",
  "void",
  "scarlet",
  "coal",
  "atelier",
  "gift",
  "flow",
  "gallery",
  "day",
  "envelope",
  "iris",
] as const;

export type PaletteId = (typeof PALETTE_IDS)[number];

export type PalettePreview = {
  id: PaletteId;
  name: string;
  source: string;
  note: string;
  scheme: "dark" | "light";
  canvas: string;
  section: string;
  element: string;
  accent: string;
  accentMid: string;
  accentWarm: string;
  onAccent: string;
};

/** Lookbook chips. Hex must match `html[data-palette]` in globals.css. */
export const PALETTES: readonly PalettePreview[] = [
  {
    id: "now",
    name: "Сейчас",
    source: "Это приложение",
    note: "Сине-серый дашборд. Контроль, от которого уходим.",
    scheme: "dark",
    canvas: "#111116",
    section: "#1c1c24",
    element: "#2a2a34",
    accent: "#ffc043",
    accentMid: "#ffb03a",
    accentWarm: "#ff7a4d",
    onAccent: "#1a1206",
  },
  {
    id: "scene",
    name: "Сцена",
    source: "TIDAL + тёплое золото",
    note: "Янтарные стены. Золото в комнате, не только на кнопке.",
    scheme: "dark",
    canvas: "#12100c",
    section: "#1c1912",
    element: "#2a2418",
    accent: "#ffc043",
    accentMid: "#ffb03a",
    accentWarm: "#ff7a4d",
    onAccent: "#1a1206",
  },
  {
    id: "void",
    name: "Вакуум",
    source: "TIDAL",
    note: "Пустота без оттенка. Белый play, никаких стен.",
    scheme: "dark",
    canvas: "#000000",
    section: "#0a0a0a",
    element: "#1a1a1a",
    accent: "#ffffff",
    accentMid: "#ffffff",
    accentWarm: "#f4f4f4",
    onAccent: "#000000",
  },
  {
    id: "scarlet",
    name: "Алый",
    source: "Apple Music",
    note: "Вишнёвый зал. Красный в стенах и волосках.",
    scheme: "dark",
    canvas: "#14080a",
    section: "#221014",
    element: "#321820",
    accent: "#fa586a",
    accentMid: "#fa2d48",
    accentWarm: "#d60017",
    onAccent: "#ffffff",
  },
  {
    id: "coal",
    name: "Уголь",
    source: "Spotify",
    note: "Хвойный уголь. Зелень в панелях и рамках.",
    scheme: "dark",
    canvas: "#0c1410",
    section: "#142018",
    element: "#1c2e22",
    accent: "#1ed760",
    accentMid: "#1ed760",
    accentWarm: "#1abc54",
    onAccent: "#000000",
  },
  {
    id: "atelier",
    name: "Ателье",
    source: "Suno",
    note: "Бумажная студия. Сливки в стенах и кнопке.",
    scheme: "dark",
    canvas: "#141310",
    section: "#1e1c18",
    element: "#2a2720",
    accent: "#f7f4ef",
    accentMid: "#f7f4ef",
    accentWarm: "#edeae4",
    onAccent: "#101012",
  },
  {
    id: "gift",
    name: "Подарок",
    source: "Своё, песня в подарок",
    note: "Футляр. Шампань в дереве стен, не только на CTA.",
    scheme: "dark",
    canvas: "#16110e",
    section: "#221a16",
    element: "#2e241c",
    accent: "#d4c4a8",
    accentMid: "#c9b896",
    accentWarm: "#b08968",
    onAccent: "#1a1410",
  },
  {
    id: "flow",
    name: "Поток",
    source: "Deezer",
    note: "Фиолетовая комната. Холст, меню и поля в одном оттенке.",
    scheme: "dark",
    canvas: "#120a1c",
    section: "#1c122c",
    element: "#2a183c",
    accent: "#a238ff",
    accentMid: "#d000c8",
    accentWarm: "#ff0092",
    onAccent: "#ffffff",
  },
  {
    id: "gallery",
    name: "Галерея",
    source: "Apple Music, день",
    note: "Музейный свет. Вишня в стенах, не только на кнопке.",
    scheme: "light",
    canvas: "#f0e8ea",
    section: "#f7f2f3",
    element: "#fffafa",
    accent: "#fa586a",
    accentMid: "#fa2d48",
    accentWarm: "#d60017",
    onAccent: "#ffffff",
  },
  {
    id: "day",
    name: "День",
    source: "TIDAL, день",
    note: "Белый день. Чёрный play, стены без оттенка.",
    scheme: "light",
    canvas: "#f2f2f2",
    section: "#fafafa",
    element: "#ffffff",
    accent: "#111111",
    accentMid: "#1a1a1a",
    accentWarm: "#2a2a2a",
    onAccent: "#ffffff",
  },
  {
    id: "envelope",
    name: "Конверт",
    source: "Своё, песня в подарок",
    note: "Бумага днём. Бронза в льне стен и на CTA.",
    scheme: "light",
    canvas: "#e8e2d4",
    section: "#f3eee4",
    element: "#faf7ef",
    accent: "#8f6a3e",
    accentMid: "#a67c4a",
    accentWarm: "#c4956a",
    onAccent: "#fff8ee",
  },
  {
    id: "iris",
    name: "Ирис",
    source: "Deezer, день",
    note: "Сиреневая бумага. Холст, меню и поля в одном свете.",
    scheme: "light",
    canvas: "#ece6f4",
    section: "#f5f0fa",
    element: "#fcf9ff",
    accent: "#7a28e8",
    accentMid: "#c020c0",
    accentWarm: "#e01080",
    onAccent: "#ffffff",
  },
];

const APPLIED_IDS = PALETTE_IDS.filter((id) => id !== "now").join("|");

export const PALETTE_BOOT_SCRIPT = `try{var p=localStorage.getItem("${PALETTE_STORAGE_KEY}");if(/^(${APPLIED_IDS})$/.test(p||""))document.documentElement.setAttribute("data-palette",p)}catch(e){}`;

export function isPaletteId(value: string | null | undefined): value is PaletteId {
  return Boolean(value && (PALETTE_IDS as readonly string[]).includes(value));
}

export function readStoredPalette(): PaletteId {
  if (typeof window === "undefined") return "now";
  try {
    const value = localStorage.getItem(PALETTE_STORAGE_KEY);
    return isPaletteId(value) ? value : "now";
  } catch {
    return "now";
  }
}

export function applyPalette(id: PaletteId) {
  const root = document.documentElement;
  if (id === "now") {
    root.removeAttribute("data-palette");
    try {
      localStorage.removeItem(PALETTE_STORAGE_KEY);
    } catch {
      /* private mode */
    }
  } else {
    root.setAttribute("data-palette", id);
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, id);
    } catch {
      /* private mode */
    }
  }
  const canvas = PALETTES.find((item) => item.id === id)?.canvas ?? "#111116";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", canvas);
}
