export interface SpecificWorkItem {
  id: string;
  slug: string;
  title: string;
  mediaType: string;
  category: string;
  image?: string;
  isHero: boolean;
  aspect: string;
  col: number;
  description?: string;
  content: string;
}

export const specificWorkData: SpecificWorkItem[] = [
  {
    id: "Print Media/Branding/brand-identity-print",
    slug: "Print Media/Branding/brand-identity-print",
    title: "Luxury Stationery & Print",
    mediaType: "Print Media",
    category: "Branding",
    image: "/Images/Design Parliament.png",
    isHero: true,
    aspect: "16/9",
    col: 1,
    description: "Premium tactile print branding and paper textures.",
    content: `# Luxury Stationery & Print\n\nA complete print identity system featuring foil stamping and custom embossing.`,
  },
  {
    id: "Digital Media/Graphics/digital-banner-graphics",
    slug: "Digital Media/Graphics/digital-banner-graphics",
    title: "Digital Campaign Graphics",
    mediaType: "Digital Media",
    category: "Graphics",
    image: "/Images/Screenshot_20240517_220144_WhatsApp.jpg",
    isHero: false,
    aspect: "4/5",
    col: 1,
    description: "High-impact social media campaign graphics.",
    content: `# Digital Campaign Graphics\n\nDynamic visual graphics engineered for multi-platform digital engagement.`,
  },
  {
    id: "Digital Media/UI Design/mobile-app-ui",
    slug: "Digital Media/UI Design/mobile-app-ui",
    title: "Modern Financial UI",
    mediaType: "Digital Media",
    category: "UI Design",
    image: "/Images/posts.png",
    isHero: false,
    aspect: "3/4",
    col: 2,
    description: "Sleek dark mode mobile application design.",
    content: `# Modern Financial UI\n\nA clean digital product interface exploring fluid micro-interactions and dark mode color palettes.`,
  },
  {
    id: "Print Media/Invitation Cards/Chalse",
    slug: "Print Media/Invitation Cards/Chalse",
    title: "Chalse",
    mediaType: "Print Media",
    category: "Invitation Cards",
    isHero: false,
    aspect: "3/4",
    col: 1,
    description: "no descriptioin",
    content: `"ચાલશે" (Chalse) is more than just a Gujarati word —it reflects a familiar mindset. It's the phrase people casually use when something is "good enough," often carrying a sense of comfort, laziness, or postponement. This artwork translates that everyday expression into typography by embedding meaning directly into its letterforms.\n\nThe first letter subtly incorporates a pair of crossed feet, symbolizing the relaxed posture of someone sitting back with the attitude of "It'll do." Rather than simply writing the word, the typography illustrates the behavior it represents. Combined with vibrant colors and playful forms, the design captures the lighthearted yet relatable nature of this common Gujarati expression, transforming a spoken phrase into a visual narrative.`,
  },
  {
    id: "Print Media/Packaging/box-packaging",
    slug: "Print Media/Packaging/box-packaging",
    title: "Artisanal Packaging",
    mediaType: "Print Media",
    category: "Packaging",
    image: "/Images/work.png",
    isHero: false,
    aspect: "3/4",
    col: 1,
    description: "Sustainable tactile package design.",
    content: `# Artisanal Packaging\n\nMinimalist packaging crafted for artisanal products.`,
  },
];
