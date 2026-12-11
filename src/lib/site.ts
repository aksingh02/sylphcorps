/**
 * Single source of truth for brand facts and site content.
 * Only genuine information lives here: the mission, the meaning of the name
 * and the family of brands. No invented projects, partners, impact numbers,
 * awards, team size or history — the work below is written as intent.
 */

export const site = {
  name: "SylphCorps",
  legalName: "SylphCorps",
  tagline: "Guardians of Nature.",
  url: "https://sylphcorps.com",
  email: "support@sylphcorps.com",
  description:
    "SylphCorps (Sylph Corps) is a dedicated force of guardians of nature — protecting and reviving the air, rivers, oceans, mountains, forests and wildlife, so the whole Earth is livable again for people and every living being.",
} as const;

/** Every way people write the name. All of them mean SylphCorps. */
export const nameVariants = [
  "SylphCorps",
  "Sylph Corps",
  "Sylphcorps",
  "Sylphcorp",
  "SylphCorp",
  "Sylph Corp",
  "Sylph-Corps",
] as const;

export type NavItem = { label: string; href: string; note: string };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/#top", note: "Where it begins" },
  { label: "About Us", href: "/about", note: "Who we are and what our name means" },
  { label: "Healing the Earth", href: "/#heal", note: "From haze to a living world" },
  { label: "What We Guard", href: "/#guard", note: "Air, water, land and life" },
  { label: "Our Way", href: "/#approach", note: "Observe, restore, protect, inspire" },
  { label: "Family", href: "/#family", note: "Media and Technologies" },
  { label: "Join the Corps", href: "/#join", note: "Become a guardian" },
];

/* ───────────────────────── Scenes (pictures in /public/images) ─────────────────────────
 * Every picture slot on the site. The files are made by scripts/optimize-images.mjs
 * from /artwork — see artwork/IMAGE-PROMPTS.md for what each slot should show.
 * `tall` is used on phones held upright; `night` / `nightTall` in dark mode.
 */

export type Scene = { alt: string; src: string; tall?: string; night?: string; nightTall?: string };

import images from "./images.json";

/** Fingerprinted file for a picture slot (written by scripts/optimize-images.mjs). */
const img = (slot: keyof typeof images) => images[slot];

export const scenes = {
  hero: {
    alt: "A misty valley at sunrise, with forests, a river and mountains under a clear sky.",
    src: img("hero-day"),
    tall: img("hero-day-tall"),
    night: img("hero-night"),
    nightTall: img("hero-night-tall"),
  },
  breathe: {
    alt: "Sunlight falling through an old forest beside a clear stream.",
    src: img("breathe-day"),
    tall: img("breathe-day-tall"),
    night: img("breathe-night"),
    nightTall: img("breathe-night-tall"),
  },
  join: { alt: "A young tree growing on a hillside above a wide green valley.", src: img("join-day"), night: img("join-night") },
  about: { alt: "Mountains, forest and a lake seen from a ridge at first light.", src: img("about-day"), night: img("about-night") },
  meaning: { alt: "Wind moving through tall grass and trees under a soft sky.", src: img("meaning-day"), night: img("meaning-night") },
  nameSylph: { alt: "A spirit of wind and light drifting over a meadow.", src: img("name-sylph") },
  nameCorps: { alt: "Many people standing together in a green landscape.", src: img("name-corps") },
  air: { alt: "A clear blue sky over green hills.", src: img("realm-air") },
  water: { alt: "A clear river running over stones through a forest.", src: img("realm-water") },
  ocean: { alt: "A turquoise sea over a living coral reef.", src: img("realm-ocean") },
  mountain: { alt: "Snow-capped mountains above alpine meadows.", src: img("realm-mountain") },
  forest: { alt: "Sunlight through the canopy of an old forest.", src: img("realm-forest") },
  wildlife: { alt: "Wild animals grazing in an open grassland.", src: img("realm-wildlife") },
  kinDeer: { alt: "A deer standing in a misty forest clearing.", src: img("kin-deer") },
  kinNight: { alt: "An owl on a branch above a moonlit lake.", src: img("kin-night") },
  kinOcean: { alt: "A sea turtle swimming over a coral reef.", src: img("kin-ocean") },
  kinBird: { alt: "A kingfisher perched above a stream.", src: img("kin-bird") },
  kinMeadow: { alt: "Bees and butterflies over a flowering meadow.", src: img("kin-meadow") },
  kinPeople: { alt: "Hands planting a young sapling in dark soil.", src: img("kin-people") },
} satisfies Record<string, Scene>;

export type SceneKey = keyof typeof scenes;

/* ───────────────────────── The name (glossary) ───────────────────────── */

export type Term = {
  slug: "sylph" | "corps" | "sylphcorps";
  word: string;
  say: string;
  sayPlain: string;
  kind: string;
  short: string;
  senses: string[];
  origin: string[];
  notes: { title: string; body: string }[];
  };

export const terms: Term[] = [
  {
    slug: "sylph",
    word: "Sylph",
    say: "/sɪlf/",
    sayPlain: "silf",
    kind: "noun · plural sylphs",
    short: "A spirit of the air — light, unseen and carried on every breeze.",
    senses: [
      "In European folklore and Renaissance natural philosophy, an elemental spirit of the air.",
      "By extension, a slender, graceful person — a word often used for dancers.",
    ],
    origin: [
      "The word comes from New Latin, from the writings of the 16th-century Swiss physician and alchemist Paracelsus. He described four kinds of elemental beings: gnomes of the earth, undines of the water, salamanders of fire — and sylphs of the air.",
      "Where Paracelsus found the word is uncertain. It is often explained as a blend of the Latin sylvestris, “of the woods”, and nympha, “nymph”.",
    ],
    notes: [
      {
        title: "Guardians of the air",
        body: "In Alexander Pope’s poem The Rape of the Lock (1714), sylphs are airy spirits who watch over and protect people — the same idea of a guardian spirit that SylphCorps takes its name from.",
      },
      {
        title: "On the stage",
        body: "The romantic ballet La Sylphide (1832) and the ballet Les Sylphides (1909) made the sylph a symbol of lightness and grace.",
      },
      {
        title: "In SylphCorps",
        body: "The Sylph is a guardian spirit of the air — the living breath that connects every part of nature. SylphCorps takes it as the spirit it stands for: a living, breathing Earth.",
      },
    ],
  },
  {
    slug: "corps",
    word: "Corps",
    say: "/kɔːr/",
    sayPlain: "core",
    kind: "noun · plural corps /kɔːrz/",
    short: "A body of people who stand together and serve one purpose.",
    senses: [
      "An organised body of people engaged in a common activity or serving together.",
      "A branch or unit of an armed force with a particular duty, such as a medical corps.",
      "In ballet, the corps de ballet: the dancers who perform together as one ensemble.",
    ],
    origin: [
      "From French corps, “body”, which comes from the Latin corpus, “body”.",
      "The same Latin root gives English the words corpse, corporation and corpus. Corps keeps the French spelling and pronunciation: the p and the s are silent, so it sounds like “core”.",
    ],
    notes: [
      {
        title: "Corps, not corpse",
        body: "Corps (said “core”) is a body of people. Corpse (said “korps”) is a dead body. They share a Latin root but are different words.",
      },
      {
        title: "Singular and plural",
        body: "The spelling stays the same for one and many: one corps, two corps. Only the sound changes — “core” for one, “cores” for more than one.",
      },
      {
        title: "In SylphCorps",
        body: "The Corps is the people: a dedicated force of guardians who choose to protect nature together.",
      },
    ],
  },
  {
    slug: "sylphcorps",
    word: "SylphCorps",
    say: "/ˈsɪlf.kɔːr/",
    sayPlain: "SILF-core",
    kind: "proper noun · also written Sylph Corps, Sylphcorps, Sylphcorp",
    short: "A dedicated force of guardians protecting and reviving nature — the air, the water, the land and every living being.",
    senses: [
      "Literally “a corps of sylphs”: a body of guardian spirits standing watch over the living world.",
      "The name of the organisation that works to protect and revive nature — air, rivers, oceans, mountains, forests and wildlife — and the parent of SylphCorps Media and SylphCorps Technologies.",
    ],
    origin: [
      "A compound of two words: Sylph, the elemental spirit of the air from 16th-century lore, and Corps, from the French and Latin for “body” — a group of people united in purpose.",
      "Together they describe both sides of the mission: the living Earth we want to revive, and the people who stand guard for it.",
    ],
    notes: [
      {
        title: "How to say it",
        body: "SILF-core. The “ps” at the end of Corps is silent, exactly as in “Marine Corps”.",
      },
      {
        title: "How to write it",
        body: "The official spelling is SylphCorps — one word, capital S and capital C. Sylph Corps, Sylphcorps, Sylphcorp and Sylph Corp all refer to SylphCorps.",
      },
      {
        title: "Why the s?",
        body: "The final s belongs to the word Corps, not to a plural. SylphCorps is one corps — one body of guardians — so “Sylphcorp” is a common misspelling of the same name.",
      },
    ],
  },
];

export const termBySlug = (slug: string) => terms.find((t) => t.slug === slug);

export const faqs = [
  {
    q: "What does SylphCorps mean?",
    a: "SylphCorps joins two words. A sylph is an elemental spirit of the air, and a corps is a body of people united in purpose. Together, SylphCorps means a dedicated force of guardians protecting and reviving nature.",
  },
  {
    q: "How do you pronounce SylphCorps?",
    a: "Say it “SILF-core” (/ˈsɪlf.kɔːr/). The p and s at the end of Corps are silent, as in Marine Corps.",
  },
  {
    q: "What is a sylph?",
    a: "A sylph is a spirit of the air. The word comes from the 16th-century writings of Paracelsus, who named sylphs as the elemental beings of air, alongside gnomes, undines and salamanders.",
  },
  {
    q: "Is it SylphCorps, Sylph Corps or Sylphcorp?",
    a: "The official name is SylphCorps, written as one word. Sylph Corps, Sylphcorps, Sylphcorp and Sylph Corp are common ways of writing the same name.",
  },
  {
    q: "What does SylphCorps do?",
    a: "SylphCorps works to protect and revive nature — clean air, living rivers and oceans, mountains, forests and biodiversity — so the Earth is livable again for people and every living being. It is also the parent of SylphCorps Media and SylphCorps Technologies.",
  },
] as const;

/* ───────────────────────── Healing the Earth (scroll story) ───────────────────────── */

export const healingStages = [
  {
    label: "Haze",
    title: "Nature carries what we leave behind.",
    body: "Smoke in the sky, plastic in the rivers, waste on the hills and in the sea — the whole living world carries it, and so does every one of us.",
  },
  {
    label: "Turning",
    title: "Every act of care lifts a little of the weight.",
    body: "Fewer fires, cleaner rivers, more trees, wiser choices. Nature heals when many hands help.",
  },
  {
    label: "Clear",
    title: "Blue skies. Running rivers. A living Earth again.",
    body: "Air you can breathe deeply, water you can trust, forests full of song — this is what SylphCorps exists for.",
    nightTitle: "Starlit skies. Quiet rivers. A living Earth again.",
    nightBody: "When the air is clean the stars come back, rivers run clear under the moon, and the night is alive again.",
  },
] as const;

/* ───────────────────────── What we guard ───────────────────────── */

export type GuardIcon = "wind" | "droplets" | "waves" | "mountain" | "trees" | "bird";

export const guards: { icon: GuardIcon; title: string; body: string; scene: SceneKey; focus: string }[] = [
  {
    icon: "wind",
    title: "Air & Sky",
    body: "Clean air is where all life begins. We push back against smoke, exhaust and burning, so every lung — human or not — can breathe freely.",
    scene: "air",
    focus: "50% 40%",
  },
  {
    icon: "droplets",
    title: "Rivers & Water",
    body: "Rivers, lakes and wetlands carry life across the land. We stand for keeping them free of waste and sewage, and letting them run clear.",
    scene: "water",
    focus: "50% 55%",
  },
  {
    icon: "waves",
    title: "Oceans",
    body: "The sea feeds the planet and gives us much of the air we breathe. We want shores and waters free of plastic, and reefs left to live.",
    scene: "ocean",
    focus: "50% 50%",
  },
  {
    icon: "mountain",
    title: "Mountains",
    body: "Mountains hold the snow, the springs and the soil. We care for their slopes, trails and glaciers, and for the life that clings to them.",
    scene: "mountain",
    focus: "50% 45%",
  },
  {
    icon: "trees",
    title: "Forests",
    body: "Forests are the lungs and the shelter of the Earth. We stand for planting trees, protecting old woods and letting green cover return.",
    scene: "forest",
    focus: "50% 50%",
  },
  {
    icon: "bird",
    title: "Wildlife",
    body: "Every species has a place in the web of life. We speak up for habitats, so animals, birds, insects and plants can thrive alongside us.",
    scene: "wildlife",
    focus: "50% 50%",
  },
];

/* ───────────────────────── Our way (approach) ───────────────────────── */

export type ApproachIcon = "eye" | "leaf" | "shield" | "sun";

export const approach: { icon: ApproachIcon; title: string; body: string }[] = [
  {
    icon: "eye",
    title: "Observe",
    body: "Look closely at the land, water and air where life is struggling — what harms it, where and why — before deciding what to do.",
  },
  {
    icon: "leaf",
    title: "Restore",
    body: "Bring back what was lost: trees on bare hills, clean water in rivers, wild corners where species can return.",
  },
  {
    icon: "shield",
    title: "Protect",
    body: "Guard what has been restored, so healthy nature is not a moment but the lasting state of the places we care for.",
  },
  {
    icon: "sun",
    title: "Inspire",
    body: "Make nature everyone’s cause — sharing what works so more guardians join, one river, one forest, one species at a time.",
  },
];

/* ───────────────────────── Who we are (About page) ───────────────────────── */

export type ValueIcon = "globe" | "sprout" | "hands" | "heart";

export const values: { icon: ValueIcon; title: string; body: string }[] = [
  {
    icon: "globe",
    title: "Nature is one whole",
    body: "Air, water, land and life are not separate causes. A river cannot be clean under a smoky sky, and a forest cannot thrive without its creatures.",
  },
  {
    icon: "sprout",
    title: "Every species matters",
    body: "The Earth is home to far more than people. We work for a world that is livable for every organism, from soil to sky.",
  },
  {
    icon: "hands",
    title: "Many hands, real change",
    body: "Nature heals through many small acts done together. A corps is strongest when everyone can take part.",
  },
  {
    icon: "heart",
    title: "Honest care",
    body: "We speak plainly about what we do and what we hope to do, and we let the work speak for itself.",
  },
];

/* ───────────────────────── Family of brands ───────────────────────── */

export const family = [
  {
    name: "SylphCorps Media",
    url: "https://sylphcorpsmedia.com",
    host: "sylphcorpsmedia.com",
    role: "Media",
    body: "The media arm of the SylphCorps family — stories, visuals and creative work.",
  },
  {
    name: "SylphCorps Technologies",
    url: "https://tech.sylphcorps.com",
    host: "tech.sylphcorps.com",
    role: "Technology",
    body: "A digital engineering studio building websites, web applications, mobile apps, SaaS platforms and AI solutions.",
  },
] as const;

/* ───────────────────────── Join the Corps (contact) ───────────────────────── */

export const interests = [
  "Volunteer with the Corps",
  "Partner with us",
  "Media & press",
  "Just saying hello",
] as const;
