/**
 * Destination Discovery (S4 / C3): 12 planner places + region order.
 * Himachal & Ladakh first so the Shimla opener reads 01 / 12.
 */

export type Pref = "hills" | "water" | "sacred" | "heritage";

export type Place = {
  id: string;
  name: string;
  region: string;
  regionId: string;
  /** Index one-line descriptor (honest, no times/distances). */
  descriptor: string;
  /** Stage description beside the large photograph. */
  sentence: string;
  alt: string;
  avg: string;
  image: string;
  credit: string;
  creditUrl: string;
  license: string;
  prefs: Pref[];
  terrain: "heritage" | "water" | "mountain" | "city";
  role?: "primary" | "secondary";
};

export type Region = {
  id: string;
  label: string;
  placeIds: string[];
  /** Kept for older region-chapter consumers; primary photo only in C3. */
  photos: [string, string];
};

const BASE = "/images/destinations";

export const places: Place[] = [
  {
    id: "shimla",
    name: "Shimla",
    region: "Himachal & Ladakh",
    regionId: "himachal",
    descriptor: "The old hill capital, spread along a ridge",
    sentence: "Shimla’s rooftops and the ridges beyond, as the sun goes down.",
    alt: "Rooftops of Shimla in the foreground and layers of hazy ridges under a low orange sun",
    avg: "#646467",
    image: `${BASE}/shimla-4x5-400.webp`,
    credit: "Slyronit",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Sunset,_Shimla.jpg",
    license: "CC BY-SA 4.0",
    prefs: ["hills", "heritage"],
    terrain: "heritage",
  },
  {
    id: "manali",
    name: "Manali",
    region: "Himachal & Ladakh",
    regionId: "himachal",
    descriptor: "Snow peaks at the head of the Kullu valley",
    sentence: "Snow peaks above Manali, catching low sun over the forested valley.",
    alt: "Snow-capped peaks above Manali lit by low sun, with dark forested slopes below",
    avg: "#6b89a9",
    image: `${BASE}/manali-4x5-400.webp`,
    credit: "Adam Jones",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Sunset_View_of_Mountains_-_Manali_-_Himachal_Pradesh_-_India_(26617843255).jpg",
    license: "CC BY-SA 2.0",
    prefs: ["hills"],
    terrain: "mountain",
  },
  {
    id: "ladakh",
    name: "Ladakh",
    region: "Himachal & Ladakh",
    regionId: "himachal",
    descriptor: "Leh, and the road on to Pangong lake",
    sentence:
      "Leh Palace and the Tsemo ridge above Leh, from Shanti Stupa in evening light.",
    alt: "Leh Palace and Namgyal Tsemo on a ridge lit by evening sun, with the old town of Leh below and bare mountains behind",
    avg: "#696151",
    image: `${BASE}/ladakh-4x5-400.webp`,
    credit: "McKay Savage",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:India_-_Ladakh_-_Leh_-_068_-_Sunset_over_Leh_(3844574513).jpg",
    license: "CC BY 2.0",
    prefs: ["hills", "water"],
    terrain: "water",
  },
  {
    id: "amritsar",
    name: "Amritsar",
    region: "Punjab",
    regionId: "punjab",
    descriptor: "Harmandir Sahib and the old walled city",
    sentence:
      "Harmandir Sahib, the Golden Temple, across the Amrit Sarovar in low golden light.",
    alt: "The Golden Temple in Amritsar glowing gold across the still sarovar, under an amber sky with the sun low behind it",
    avg: "#9b8e6d",
    image: `${BASE}/amritsar-4x5-400.webp`,
    credit: "Maharajaking84",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Shri_Harmandir_Sahib_,_Golden_Temple._Amritsar_,_Punjab_,_India.jpg",
    license: "CC BY-SA 4.0",
    prefs: ["sacred", "heritage"],
    terrain: "heritage",
  },
  {
    id: "delhi",
    name: "Delhi",
    region: "Delhi & the Golden Triangle",
    regionId: "triangle",
    descriptor: "Mughal tombs, old bazaars and the capital",
    sentence:
      "Humayun’s Tomb in Nizamuddin, Delhi, with palms against an evening sky.",
    alt: "Humayun’s Tomb in Delhi in warm evening light, tall palms in front and an orange sky behind",
    avg: "#6a462b",
    image: `${BASE}/delhi-4x5-400.webp`,
    credit: "Sachin Ghai",
    creditUrl: "https://commons.wikimedia.org/wiki/File:HUMAYUN_TOMB_(4).jpg",
    license: "CC BY-SA 4.0",
    prefs: ["heritage"],
    terrain: "city",
  },
  {
    id: "agra",
    name: "Agra",
    region: "Delhi & the Golden Triangle",
    regionId: "triangle",
    descriptor: "The Taj Mahal and the old Mughal city on the Yamuna",
    sentence:
      "The Taj Mahal across the Yamuna from Mehtab Bagh, in morning mist.",
    alt: "The Taj Mahal faint and golden in morning mist, seen across the river from the Mehtab Bagh gardens",
    avg: "#94713f",
    image: `${BASE}/agra-4x5-400.webp`,
    credit: "Narender9",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Tajmahal_Rising_out_of_the_Mist.jpg",
    license: "CC BY-SA 3.0",
    prefs: ["heritage"],
    terrain: "heritage",
  },
  {
    id: "jaipur",
    name: "Jaipur",
    region: "Delhi & the Golden Triangle",
    regionId: "triangle",
    descriptor: "The pink city of Hawa Mahal and Amber Fort",
    sentence:
      "Hawa Mahal, the pink sandstone palace front in Jaipur’s old city, in early sun.",
    alt: "The honeycomb facade of Hawa Mahal in Jaipur lit warm orange by a low sun",
    avg: "#cb8d50",
    image: `${BASE}/jaipur-4x5-400.webp`,
    credit: "jokertrekker",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Hawa_Mahal_at_Sunrise,_Jaipur_-_panoramio.jpg",
    license: "CC BY 3.0",
    prefs: ["heritage"],
    terrain: "heritage",
  },
  {
    id: "rishikesh",
    name: "Rishikesh",
    region: "Uttarakhand",
    regionId: "uttarakhand",
    descriptor: "Lakshman Jhula and the Ganga between the hills",
    sentence:
      "Lakshman Jhula spanning the Ganga at Rishikesh, with the hillside town beyond.",
    alt: "Lakshman Jhula suspension bridge over turquoise Ganga water at Rishikesh, red towers and forested hills behind",
    avg: "#4f6d6a",
    image: `${BASE}/rishikesh-4x5-400.webp`,
    credit: "Snehrashmi",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Lakshman_Jhula_Bridge_-_Hrishikesh_-_Uttarakhand_001.jpg",
    license: "CC BY-SA 4.0",
    prefs: ["water", "sacred"],
    terrain: "water",
  },
  {
    id: "haridwar",
    name: "Haridwar",
    region: "Uttarakhand",
    regionId: "uttarakhand",
    descriptor: "Har Ki Pauri and the evening Ganga aarti",
    sentence:
      "Evening aarti at Har Ki Pauri, lamps reflected in the Ganga at Haridwar.",
    alt: "Lamps of the evening aarti at Har Ki Pauri reflected in the dark Ganga, temples lit behind",
    avg: "#311f14",
    image: `${BASE}/haridwar-4x5-400.webp`,
    credit: "Ekabhishek",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Evening_aarti_at_Har-ki-pauri,_Haridwar.JPG",
    license: "CC BY-SA 3.0",
    prefs: ["water", "sacred"],
    terrain: "water",
  },
  {
    id: "kedarnath",
    name: "Kedarnath",
    region: "Uttarakhand",
    regionId: "uttarakhand",
    descriptor: "A stone Shiva temple high in the Garhwal Himalaya",
    sentence:
      "Kedarnath Temple in clear mountain light, with the Garhwal massif rising behind.",
    alt: "Kedarnath Temple of grey stone under bright daylight, with a steep Himalayan mountain face behind",
    avg: "#7d827c",
    image: `${BASE}/kedarnath-4x5-400.webp`,
    credit: "Shaq774",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Kedarnath_Temple.jpg",
    license: "Public domain",
    prefs: ["hills", "sacred"],
    terrain: "mountain",
  },
  {
    id: "vaishno-devi",
    name: "Vaishno Devi",
    region: "Jammu & Kashmir",
    regionId: "jk",
    descriptor: "A hill shrine on the Trikuta mountains above Katra",
    sentence:
      "The Vaishno Devi Bhawan lit on the Trikuta hills above Katra, after dark.",
    alt: "Vaishno Devi Bhawan glowing with golden lights on a dark mountainside, a lit walkway along the hill",
    avg: "#3f3228",
    image: `${BASE}/vaishno-devi-4x5-400.webp`,
    credit: "Baap8969",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Vaishno_Devi_temple_complex_at_night.jpg",
    license: "CC0",
    prefs: ["hills", "sacred"],
    terrain: "heritage",
  },
  {
    id: "srinagar",
    name: "Srinagar",
    region: "Jammu & Kashmir",
    regionId: "jk",
    descriptor: "Dal Lake, shikaras and Mughal gardens",
    sentence: "Shikaras on Dal Lake, Srinagar, in soft evening light.",
    alt: "The prow of a blue shikara on calm Dal Lake facing another shikara and the far shore in a pale evening haze",
    avg: "#a59e96",
    image: `${BASE}/srinagar-4x5-400.webp`,
    credit: "Slyronit",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Boats_on_Dal_Lake,_Srinagar_during_Sunset.jpg",
    license: "CC BY-SA 4.0",
    prefs: ["water"],
    terrain: "water",
  },
];

/** Stage / index order: Himachal first so Shimla is 01 / 12. */
export const placeOrder: string[] = places.map((p) => p.id);

/** Listed planner place ids (canonical). */
export const PLANNER_PLACE_IDS: readonly string[] = placeOrder;

/** Alias text → place id (comparison keys use planner-store key()). */
export const PLACE_ALIASES: Record<string, string[]> = {
  amritsar: ["golden temple", "harmandir sahib", "harmandar sahib"],
  delhi: ["new delhi", "humayuns tomb"],
  agra: ["taj mahal", "taj"],
  jaipur: ["hawa mahal", "pink city"],
  shimla: ["simla"],
  ladakh: ["leh", "pangong", "pangong tso", "pangong lake"],
  srinagar: ["dal lake"],
  "vaishno-devi": [
    "vaishno devi",
    "vaishnodevi",
    "katra",
    "mata vaishno devi",
  ],
  haridwar: ["hardwar", "har ki pauri"],
  rishikesh: ["hrishikesh"],
};

/** Regions in index order (Himachal first). */
export const regions: Region[] = [
  {
    id: "himachal",
    label: "Himachal & Ladakh",
    placeIds: ["shimla", "manali", "ladakh"],
    photos: ["shimla", "shimla"],
  },
  {
    id: "punjab",
    label: "Punjab",
    placeIds: ["amritsar"],
    photos: ["amritsar", "amritsar"],
  },
  {
    id: "triangle",
    label: "Delhi & the Golden Triangle",
    placeIds: ["delhi", "agra", "jaipur"],
    photos: ["agra", "agra"],
  },
  {
    id: "uttarakhand",
    label: "Uttarakhand",
    placeIds: ["rishikesh", "haridwar", "kedarnath"],
    photos: ["rishikesh", "kedarnath"],
  },
  {
    id: "jk",
    label: "Jammu & Kashmir",
    placeIds: ["vaishno-devi", "srinagar"],
    photos: ["vaishno-devi", "srinagar"],
  },
];

export const COLLECTIONS: { id: Pref | "all"; label: string }[] = [
  { id: "all", label: "All places" },
  { id: "hills", label: "Hills & mountains" },
  { id: "water", label: "Rivers & lakes" },
  { id: "sacred", label: "Sacred places" },
  { id: "heritage", label: "Monuments & old cities" },
];

/** Illustrative corridors from Delhi — not packages or road geometry. */
export const routes = [
  {
    id: "triangle",
    name: "Golden Triangle",
    places: ["Delhi", "Agra", "Jaipur"],
    line: "The classic circuit of old cities south and west of Delhi.",
    pathId: "route-triangle",
  },
  {
    id: "amritsar",
    name: "Punjab",
    places: ["Delhi", "Amritsar"],
    line: "West to Harmandir Sahib and the sarovar at dusk.",
    pathId: "route-amritsar",
  },
  {
    id: "himalaya",
    name: "Himachal & Ladakh",
    places: ["Delhi", "Shimla", "Manali", "Leh"],
    line: "North into the hills, then the high road toward Ladakh.",
    pathId: "route-himalaya",
  },
  {
    id: "ganga",
    name: "Ganga & Char Dham",
    places: ["Delhi", "Haridwar", "Rishikesh"],
    line: "The river towns and the pilgrimage corridor beyond.",
    pathId: "route-ganga",
  },
  {
    id: "kashmir",
    name: "Jammu & Kashmir",
    places: ["Delhi", "Katra", "Srinagar"],
    line: "Toward Vaishno Devi and the lake at Srinagar.",
    pathId: "route-kashmir",
  },
] as const;

export type RouteId = (typeof routes)[number]["id"];

export function getPlace(id: string) {
  return places.find((p) => p.id === id);
}

export function placesInRegion(regionId: string) {
  const r = regions.find((x) => x.id === regionId);
  if (!r) return [];
  return r.placeIds.map((id) => getPlace(id)!).filter(Boolean);
}

/** Places offered in the planner / Destinations index. */
export function plannerPlaces() {
  return places.filter((p) => p.role !== "secondary");
}

export function collectionCount(pref: Pref | "all"): number {
  if (pref === "all") return places.length;
  return places.filter((p) => p.prefs.includes(pref)).length;
}

export function srcset4x5(id: string, fmt: "avif" | "webp"): string {
  return [400, 480, 640, 828]
    .map((w) => `${BASE}/${id}-4x5-${w}.${fmt} ${w}w`)
    .join(", ");
}

export function srcsetStageMobile(id: string, fmt: "avif" | "webp"): string {
  return [480, 828, 1200]
    .map((w) => `${BASE}/${id}-4x5-${w}.${fmt} ${w}w`)
    .join(", ");
}

export function srcsetStageDesktop(id: string, fmt: "avif" | "webp"): string {
  return [900, 1300, 1700]
    .map((w) => `${BASE}/${id}-st-${w}.${fmt} ${w}w`)
    .join(", ");
}

export const SIZES_INDEX = {
  l: "(min-width: 1280px) 448px, (min-width: 1024px) 36vw, calc(100vw - 40px)",
  w: "(min-width: 1280px) 448px, (min-width: 1024px) 36vw, calc(100vw - 40px)",
  m: "(min-width: 1280px) 264px, (min-width: 1024px) 21vw, 58vw",
  o: "(min-width: 1280px) 356px, (min-width: 1024px) 28vw, 74vw",
} as const;

export const SIZES_STAGE_DESK =
  "(min-width: 1280px) calc(50vw + 100px), (min-width: 1024px) 62vw, 100vw";
