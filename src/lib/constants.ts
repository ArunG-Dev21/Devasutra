// ─── Site Constants ──────────────────────────────────────────────────────────

export const SITE_NAME = "Devotion";
export const SITE_DESCRIPTION = "Handcrafted devotional bracelets for spiritual protection and inner peace.";

export const NAV_LINKS = [
    { label: "Shop", href: "#products" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
];

export const PRODUCTS_PER_PAGE = 4;

// Set to true to redirect product clicks to Shopify product page (Option A)
// Set to false to show in-tab product detail (Option B)
export const REDIRECT_TO_SHOPIFY = false;

export interface SwiperSlide {
    title: string;
    subtitle: string;
    description: string;
    bgColor: string;
}

export const SWIPER_SLIDES: SwiperSlide[] = [
    {
        title: "Sacred Meaning",
        subtitle: "An Ancient Tradition",
        description:
            "Each devotional bracelet carries centuries of spiritual wisdom, handcrafted to connect you with divine energy and inner tranquility.",
        bgColor: "from-amber-900/80 to-stone-900/90",
    },
    {
        title: "Spiritual Significance",
        subtitle: "Beyond Adornment",
        description:
            "More than jewelry — a sacred companion for meditation, prayer, and mindful living. Worn by seekers across traditions for millennia.",
        bgColor: "from-stone-800/80 to-amber-900/90",
    },
    {
        title: "Healing Benefits",
        subtitle: "Body, Mind & Soul",
        description:
            "Natural gemstones and sacred materials are believed to promote emotional balance, clarity of thought, and spiritual protection.",
        bgColor: "from-emerald-900/70 to-stone-900/90",
    },
    {
        title: "Divine Symbolism",
        subtitle: "Every Bead Tells a Story",
        description:
            "From Rudraksha to Sandalwood, each material carries unique symbolism — protection, devotion, compassion, and awakening.",
        bgColor: "from-purple-900/70 to-stone-900/90",
    },
    {
        title: "Mindful Living",
        subtitle: "Wear Your Intention",
        description:
            "Let your bracelet be a daily reminder to live with purpose, gratitude, and spiritual awareness. Begin each day with intention.",
        bgColor: "from-rose-900/60 to-stone-900/90",
    },
];
