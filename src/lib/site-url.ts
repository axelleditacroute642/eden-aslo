/** Domaine canonique du site. Utilisé pour metadataBase, les URL canoniques,
 *  le sitemap et robots.txt. */
export const SITE_URL = "https://eden-aslo.fr";

/** Construit une URL absolue sur le domaine canonique. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}
