import type { Metadata } from "next";

const SITE_NAME = "L'Eden d'Aslo";

/** Décrit une robe en ignorant les champs non renseignés. */
export function coatLabel(coat: { color: string; pattern: string }): string {
  return [coat.color, coat.pattern]
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .join(" ");
}

/**
 * Métadonnées d'une page : title + description uniques, URL canonique et
 * balises Open Graph / Twitter.
 *
 * Les objets `metadata` des segments sont fusionnés de façon *superficielle* :
 * un `openGraph` défini ici écrase entièrement celui du layout racine, donc on
 * répète `type`, `siteName` et `locale`.
 */
export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME,
      locale: "fr_FR",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
