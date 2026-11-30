import type { MetadataRoute } from "next";
import { readKittens, readBreeders, readGalleryAlbums } from "@/lib/store";
import { absoluteUrl } from "@/lib/site-url";

/** Pages fixes du site, de la plus importante à la moins importante. */
const STATIC_PAGES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/chatons", changeFrequency: "weekly", priority: 0.9 },
  { path: "/reproducteurs", changeFrequency: "monthly", priority: 0.8 },
  { path: "/presentation", changeFrequency: "yearly", priority: 0.7 },
  { path: "/galerie", changeFrequency: "monthly", priority: 0.7 },
  { path: "/avis", changeFrequency: "weekly", priority: 0.6 },
  { path: "/documentation", changeFrequency: "yearly", priority: 0.6 },
  { path: "/faq", changeFrequency: "yearly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.6 },
  { path: "/reserver", changeFrequency: "yearly", priority: 0.5 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [kittens, breeders, albums] = await Promise.all([
    readKittens(),
    readBreeders(),
    readGalleryAlbums(),
  ]);
  const lastModified = new Date();

  return [
    ...STATIC_PAGES.map((page) => ({
      url: absoluteUrl(page.path),
      lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    // les chatons vendus restent en ligne mais pèsent moins
    ...kittens.map((kitten) => ({
      url: absoluteUrl(`/chatons/${kitten.slug}`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: kitten.status === "vendu" ? 0.4 : 0.8,
    })),
    ...breeders.map((breeder) => ({
      url: absoluteUrl(`/reproducteurs/${breeder.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...albums.map((album) => ({
      url: absoluteUrl(`/galerie/${album.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
