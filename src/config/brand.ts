const shortName = "Hirvansham";
const instagramHandle = "silkmode_fashion";

// Keep existing destinations until the new domain and accounts are active.
export const brand = {
  shortName,
  name: `${shortName} Fashion`,
  siteUrl: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://hirvanshamfashion.in").origin,
  email: "hirvanshamfashion@gmail.com",
  adminEmailFallback: "silkmodefashion06@gmail.com",
  ordersEmail: "orders@silkmodefashion.in",
  lotus: "/images/hirvansham-lotus.png",
  logo: "/images/hirvansham-logo.jpeg",
  emblem: "/images/hirvansham-emblem.png",
  instagramHandle,
  instagramUrl: `https://www.instagram.com/${instagramHandle}/`,
  facebookUrl: "https://www.facebook.com/people/Silk-mode-fashion/61596914125053/",
} as const;
