const shortName = "Hirvansham";
const instagramHandle = "hirvansham_fashion";

const address = {
  streetAddress: "20, Nilkanth Bunglows, B/H-Gail Tower, N/R-Manav Apartment, Anand Mahal Road, Adajan",
  addressLocality: "Surat",
  addressRegion: "Gujarat",
  postalCode: "395009",
  addressCountry: "IN",
};

export const brand = {
  shortName,
  address,
  fullAddress: `${address.streetAddress}, ${address.addressLocality} - ${address.postalCode}, ${address.addressRegion}, India`,
  name: `${shortName} Fashion`,
  siteUrl: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://hirvanshamfashion.in").origin,
  email: "hirvanshamfashion@gmail.com",
  adminEmailFallback: "hirvanshamfashion@gmail.com",
  ordersEmail: "orders@hirvanshamfashion.in",
  navbarLogo: "/images/hirvansham-navbar.png",
  lotus: "/images/hirvansham-lotus.png",
  logo: "/images/hirvansham-logo.jpeg",
  emblem: "/images/hirvansham-emblem.png",
  instagramHandle,
  instagramUrl: `https://www.instagram.com/${instagramHandle}/`,
  facebookUrl: "https://www.facebook.com/people/Silk-mode-fashion/61596914125053/",
} as const;
