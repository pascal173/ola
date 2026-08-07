const DEFAULT_ARTWORKS = [
  {
    id: "after-rain",
    title: "After Rain, A City Holds Still",
    artist: "Mara Ibekwe",
    category: "Charcoal",
    year: "2026",
    size: "24 x 30 in",
    status: "Available",
    price: "NGN 280,000",
    image: "assets/art/after-rain.jpg",
    featured: true,
    description:
      "Layered drawing marks and soft geometry suggest streets after rainfall, with small glints of warmth pushing through cool air.",
  },
  {
    id: "red-room-study",
    title: "Red Room Study",
    artist: "Mara Ibekwe",
    category: "Ink",
    year: "2025",
    size: "18 x 24 in",
    status: "Reserved",
    price: "NGN 190,000",
    image: "assets/art/red-room-study.jpg",
    featured: true,
    description:
      "A saturated interior study made from ink wash, paper fragments, and drawn marks that feel almost architectural.",
  },
  {
    id: "tidal-index",
    title: "Tidal Index",
    artist: "Mara Ibekwe",
    category: "Pencil",
    year: "2026",
    size: "20 x 28 in",
    status: "Available",
    price: "NGN 220,000",
    image: "assets/art/tidal-index.jpg",
    featured: true,
    description:
      "A graphite-led drawing about marine rhythms, annotated like a weather chart and softened by hand-pulled texture.",
  },
  {
    id: "orchard-at-night",
    title: "Orchard at Night",
    artist: "Mara Ibekwe",
    category: "Charcoal",
    year: "2024",
    size: "30 x 40 in",
    status: "Sold",
    price: "Sold",
    image: "assets/art/orchard-at-night.jpg",
    featured: false,
    description:
      "Deep greens and ember tones gather into a nocturne, somewhere between landscape and remembered room.",
  },
  {
    id: "soft-machines",
    title: "Soft Machines",
    artist: "Mara Ibekwe",
    category: "Mixed Media",
    year: "2026",
    size: "22 x 32 in",
    status: "Available",
    price: "NGN 260,000",
    image: "assets/art/soft-machines.jpg",
    featured: false,
    description:
      "A playful mechanical field of lilac, steel, and linen-toned marks that hums with careful imbalance.",
  },
  {
    id: "golden-silence",
    title: "Golden Silence",
    artist: "Mara Ibekwe",
    category: "Ink",
    year: "2025",
    size: "16 x 20 in",
    status: "Available",
    price: "NGN 175,000",
    image: "assets/art/golden-silence.jpg",
    featured: false,
    description:
      "A warm abstract drawing with suspended lines and mineral color, designed to reward slow looking.",
  },
];

const STORE_KEY = "ola-gallery-artworks";
const AUTH_KEY = "ola-gallery-auth";
const THEME_KEY = "ola-gallery-theme";

function getStoredArtworks() {
  const saved = localStorage.getItem(STORE_KEY);
  if (!saved) return [...DEFAULT_ARTWORKS];

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_ARTWORKS];
  } catch {
    return [...DEFAULT_ARTWORKS];
  }
}

function saveArtworks(artworks) {
  localStorage.setItem(STORE_KEY, JSON.stringify(artworks));
}

function getArtwork(id) {
  return getStoredArtworks().find((art) => art.id === id);
}

function makeArtworkId(title) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "artwork"}-${Date.now().toString(36)}`;
}

function isLoggedIn() {
  return localStorage.getItem(AUTH_KEY) === "true";
}

function setLoggedIn(value) {
  if (value) {
    localStorage.setItem(AUTH_KEY, "true");
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}
