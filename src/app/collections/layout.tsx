import { brand } from "@/config/brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `All Sarees & Ethnic Collections | ${brand.name} Surat`,
  description: `Explore handcrafted Banarasi, Kanjivaram, Organza sarees and designer suit sets from Surat manufacturer ${brand.name}.`,
  alternates: {
    canonical: "/collections",
  },
};

export default function CollectionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
