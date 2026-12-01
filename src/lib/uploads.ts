import path from "path";
import { randomUUID } from "crypto";
import { put, del } from "@vercel/blob";
import { readBreeders, readGallery, readKittens, readReviews, readSite } from "@/lib/store";

const ALLOWED_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

export async function saveUploadedImage(
  file: File | null | undefined,
  subdir: string
): Promise<string | null> {
  if (!file || file.size === 0) return null;
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_IMAGE_EXT.has(ext) || !file.type.startsWith("image/")) return null;

  const blob = await put(`${subdir}/${randomUUID()}${ext}`, file, {
    access: "public",
  });

  return blob.url;
}

/** Toutes les adresses de fichiers encore utilisées quelque part sur le site. */
async function referencedFiles(): Promise<Set<string>> {
  const [gallery, kittens, breeders, site, reviews] = await Promise.all([
    readGallery(),
    readKittens(),
    readBreeders(),
    readSite(),
    readReviews(),
  ]);
  const urls = new Set<string>();
  for (const p of gallery) urls.add(p.seed);
  for (const k of kittens) {
    k.photos.forEach((u) => urls.add(u));
    for (const parent of [k.parents.father, k.parents.mother]) {
      urls.add(parent.photoSeed);
      urls.add(parent.parents.father.photoSeed);
      urls.add(parent.parents.mother.photoSeed);
    }
  }
  for (const b of breeders) b.photos.forEach((u) => urls.add(u));
  for (const d of site.documents) if (d.url) urls.add(d.url);
  for (const r of reviews) if (r.photo) urls.add(r.photo);
  return urls;
}

/**
 * Supprime un fichier du stockage, sauf s'il est encore utilisé ailleurs
 * (une même photo peut servir à la fois sur une fiche et dans la galerie).
 * À appeler APRÈS avoir enregistré la modification qui retire la référence.
 */
export async function deleteUploadedImage(url: string | null | undefined) {
  if (!url || !url.includes("blob.vercel-storage.com")) return;
  if ((await referencedFiles()).has(url)) return;
  try {
    await del(url);
  } catch {
    // blob déjà absent, on ignore
  }
}

export async function saveDocumentFile(
  file: File | null | undefined,
  id: string
): Promise<string | null> {
  if (!file || file.size === 0) return null;
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return null;

  const blob = await put(`documents/${id}-${randomUUID()}.pdf`, file, {
    access: "public",
  });
  return blob.url;
}
