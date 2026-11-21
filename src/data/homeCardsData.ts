export interface HomeCardItem {
  eyebrow: string;
  title: string;
  intro: string[];
  tagline: string[];
  href?: string;
}

export const homeCards: HomeCardItem[] = [
  {
    eyebrow: "Home",
    title: "Space",
    intro: ["Hello,", "I am Ashish Gajjar,", "& this is my web"],
    tagline: ["Living archive of ideas,", "pursuit of Better Design."],
    href: "/",
  },
  {
    eyebrow: "Work",
    title: "Rhythm",
    intro: ["Selected work,", "shaping motion,", "layout, and flow"],
    tagline: ["A focused collection of", "visual experiments."],
    href: "/work",
  },
  {
    eyebrow: "Posts",
    title: "Form",
    intro: ["Ideas in progress,", "refined through", "spacing and contrast"],
    tagline: ["Simple systems with", "a strong graphic edge."],
    href: "/posts",
  },
];
