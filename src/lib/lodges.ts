// Local seed data for Safari Atlas. This is the data source for the Explore
// map for now — no Supabase required.

export type MalariaStatus = "free" | "low" | "area";
export type PriceBand = "premium" | "ultraluxe";

export type Lodge = {
  id: string;
  name: string;
  slug: string;
  operator: string;
  country: string;
  region: string;
  reserve: string;
  lat: number;
  lng: number;
  shortDescription: string;
  habitatTags: string[];
  wildlifeTags: string[];
  activityTags: string[];
  malariaStatus: MalariaStatus;
  childMinAge: number | null;
  airstripCode: string;
  website: string;
  priceBand: PriceBand;
};

export const SEED_LODGES: Lodge[] = [
  {
    id: "lodge_sasakwa",
    name: "Singita Sasakwa Lodge",
    slug: "singita-sasakwa",
    operator: "Singita",
    country: "Tanzania",
    region: "Northern Tanzania",
    reserve: "Grumeti Reserves",
    lat: -2.0833,
    lng: 34.15,
    shortDescription: "Edwardian manor perched above the Serengeti plains.",
    habitatTags: ["savanna", "plains"],
    wildlifeTags: ["big-five", "wildebeest-migration", "cheetah"],
    activityTags: ["game-drives", "walking", "balloon"],
    malariaStatus: "area",
    childMinAge: null,
    airstripCode: "SSY",
    website: "https://www.singita.com/lodge/singita-sasakwa-lodge/",
    priceBand: "ultraluxe",
  },
  {
    id: "lodge_mombo",
    name: "Wilderness Mombo Camp",
    slug: "wilderness-mombo",
    operator: "Wilderness",
    country: "Botswana",
    region: "Okavango Delta",
    reserve: "Moremi Game Reserve",
    lat: -19.253,
    lng: 22.778,
    shortDescription: "Iconic delta camp on the predator-rich Mombo concession.",
    habitatTags: ["delta", "floodplain", "savanna"],
    wildlifeTags: ["leopard", "lion", "elephant", "wild-dog"],
    activityTags: ["game-drives", "mokoro", "walking"],
    malariaStatus: "area",
    childMinAge: 8,
    airstripCode: "MOM",
    website: "https://wildernessdestinations.com/camps/mombo-camp/",
    priceBand: "ultraluxe",
  },
  {
    id: "lodge_phinda_mountain",
    name: "andBeyond Phinda Mountain Lodge",
    slug: "andbeyond-phinda-mountain",
    operator: "andBeyond",
    country: "South Africa",
    region: "KwaZulu-Natal",
    reserve: "Phinda Private Game Reserve",
    lat: -27.8267,
    lng: 32.3367,
    shortDescription: "Family-friendly lodge in seven distinct habitats, malaria-free.",
    habitatTags: ["bushveld", "sand-forest"],
    wildlifeTags: ["big-five", "cheetah", "black-rhino"],
    activityTags: ["game-drives", "walking", "cultural-visits"],
    malariaStatus: "free",
    childMinAge: null,
    airstripCode: "PZL",
    website:
      "https://www.andbeyond.com/our-lodges/africa/south-africa/phinda-private-game-reserve/andbeyond-phinda-mountain-lodge/",
    priceBand: "premium",
  },
  {
    id: "lodge_sasaab",
    name: "Sasaab",
    slug: "sasaab",
    operator: "The Safari Collection",
    country: "Kenya",
    region: "Northern Kenya",
    reserve: "Westgate Conservancy",
    lat: 0.58,
    lng: 37.48,
    shortDescription: "Moroccan-influenced lodge above the Ewaso Nyiro river in Samburu.",
    habitatTags: ["desert", "riverine"],
    wildlifeTags: ["reticulated-giraffe", "grevy-zebra", "elephant"],
    activityTags: ["game-drives", "camel-rides", "walking"],
    malariaStatus: "low",
    childMinAge: 6,
    airstripCode: "KAL",
    website: "https://thesafaricollection.com/properties/sasaab/",
    priceBand: "premium",
  },
  {
    id: "lodge_motse",
    name: "Tswalu The Motse",
    slug: "tswalu-the-motse",
    operator: "Tswalu",
    country: "South Africa",
    region: "Northern Cape",
    reserve: "Tswalu Kalahari Reserve",
    lat: -27.2333,
    lng: 22.4167,
    shortDescription: "South Africa's largest private reserve, in the southern Kalahari.",
    habitatTags: ["semi-desert", "savanna"],
    wildlifeTags: ["aardvark", "pangolin", "black-maned-lion", "meerkat"],
    activityTags: ["game-drives", "walking", "horseback", "habituated-meerkats"],
    malariaStatus: "free",
    childMinAge: null,
    airstripCode: "TSW",
    website: "https://tswalu.com/the-motse/",
    priceBand: "ultraluxe",
  },
  {
    id: "lodge_pamushana",
    name: "Singita Pamushana Lodge",
    slug: "singita-pamushana",
    operator: "Singita",
    country: "Zimbabwe",
    region: "Lowveld",
    reserve: "Malilangwe Wildlife Reserve",
    lat: -21.0667,
    lng: 31.7833,
    shortDescription: "Cliffside lodge over a private 130,000-acre conservation reserve.",
    habitatTags: ["lowveld", "sandstone-kopjes"],
    wildlifeTags: ["big-five", "wild-dog", "black-rhino"],
    activityTags: ["game-drives", "walking", "fishing", "art-rock-tours"],
    malariaStatus: "low",
    childMinAge: null,
    airstripCode: "BFO",
    website: "https://www.singita.com/lodge/singita-pamushana-lodge/",
    priceBand: "ultraluxe",
  },
];

const MALARIA_LABEL: Record<MalariaStatus, string> = {
  free: "Malaria-free",
  low: "Low malaria risk",
  area: "Malaria area",
};

const PRICE_LABEL: Record<PriceBand, string> = {
  premium: "Premium",
  ultraluxe: "Ultra-luxe",
};

export function malariaLabel(status: MalariaStatus): string {
  return MALARIA_LABEL[status];
}

export function priceLabel(band: PriceBand): string {
  return PRICE_LABEL[band];
}

// Deterministically derive a handful of SAMPLE available booking dates over the
// next ~2 months for a lodge, so the calendar visibly shows the feature. This
// is placeholder availability — real data will come from Supabase later.
export function sampleAvailableDates(lodge: Lodge, from: Date = new Date()): Date[] {
  // Seed a small pseudo-random sequence from the lodge id so each lodge gets a
  // stable but distinct set of "open" days.
  let seed = 0;
  for (const ch of lodge.id) seed = (seed * 31 + ch.charCodeAt(0)) % 100000;

  const dates: Date[] = [];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  // Walk forward ~60 days, marking roughly 1 in 4 days as available.
  for (let i = 1; i <= 60; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    if (seed % 4 === 0) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d);
    }
  }
  return dates;
}
