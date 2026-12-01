import type { Photo } from "@/components/Gallery";
import type { Kitten } from "@/lib/kittens";
import type { Breeder } from "@/lib/breeders";

/**
 * Un dossier de la galerie. Il peut être rangé dans un autre dossier (parentId)
 * et peut être relié à un chaton ou à un reproducteur : ses photos de fiche
 * apparaissent alors automatiquement dans le dossier.
 */
export type GalleryAlbum = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  parentId?: string;
  linkedKittenId?: string;
  linkedBreederId?: string;
};

export type AlbumSources = {
  albums: GalleryAlbum[];
  photos: Photo[];
  kittens: Kitten[];
  breeders: Breeder[];
};

export function slugifyAlbum(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function uniqueAlbumSlug(title: string, albums: GalleryAlbum[], selfId?: string): string {
  const base = slugifyAlbum(title) || "dossier";
  const taken = new Set(albums.filter((a) => a.id !== selfId).map((a) => a.slug));
  let slug = base;
  let n = 2;
  while (taken.has(slug)) slug = `${base}-${n++}`;
  return slug;
}

/** Les dossiers rangés directement dans `parentId` (ou à la racine si absent). */
export function childAlbums(albums: GalleryAlbum[], parentId?: string): GalleryAlbum[] {
  const ids = new Set(albums.map((a) => a.id));
  return albums.filter((a) =>
    parentId ? a.parentId === parentId : !a.parentId || !ids.has(a.parentId)
  );
}

/** Le chemin depuis la racine jusqu'au dossier (inclus), pour le fil d'Ariane. */
export function albumTrail(albums: GalleryAlbum[], album: GalleryAlbum): GalleryAlbum[] {
  const trail: GalleryAlbum[] = [];
  const seen = new Set<string>();
  let current: GalleryAlbum | undefined = album;
  while (current && !seen.has(current.id)) {
    trail.unshift(current);
    seen.add(current.id);
    current = albums.find((a) => a.id === current!.parentId);
  }
  return trail;
}

/** Ids du dossier et de tous ses sous-dossiers (pour éviter les boucles). */
export function descendantIds(albums: GalleryAlbum[], id: string): Set<string> {
  const result = new Set<string>([id]);
  let added = true;
  while (added) {
    added = false;
    for (const a of albums) {
      if (a.parentId && result.has(a.parentId) && !result.has(a.id)) {
        result.add(a.id);
        added = true;
      }
    }
  }
  return result;
}

/** Les photos affichées dans un dossier : fiche liée + photos ajoutées au dossier. */
/** Des plus anciennes aux plus récentes ; les photos sans date restent devant, dans leur ordre. */
export function byDate(photos: Photo[]): Photo[] {
  return photos
    .map((p, i) => ({ p, i }))
    .sort((a, b) => (a.p.takenAt ?? "").localeCompare(b.p.takenAt ?? "") || a.i - b.i)
    .map(({ p }) => p);
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function albumPhotos(album: GalleryAlbum, src: AlbumSources): Photo[] {
  const linked: Photo[] = [];
  const kitten = album.linkedKittenId
    ? src.kittens.find((k) => k.id === album.linkedKittenId)
    : undefined;
  if (kitten) {
    kitten.photos.forEach((seed, i) =>
      linked.push({
        id: `kitten-${kitten.id}-${i}`,
        seed,
        caption: kitten.name,
        category: kitten.status === "vendu" ? "ancien" : "actuel",
        type: "chaton",
        position: kitten.photoPositions?.[seed],
        takenAt: kitten.photoDates?.[seed],
      })
    );
  }
  const breeder = album.linkedBreederId
    ? src.breeders.find((b) => b.id === album.linkedBreederId)
    : undefined;
  if (breeder) {
    breeder.photos.forEach((seed, i) =>
      linked.push({
        id: `breeder-${breeder.id}-${i}`,
        seed,
        caption: breeder.name,
        category: "actuel",
        type: "chat",
        position: breeder.photoPositions?.[seed],
      })
    );
  }

  const own = src.photos.filter((p) => p.albumId === album.id);
  const seen = new Set<string>();
  return byDate(
    [...own, ...linked].filter((p) => {
      if (seen.has(p.seed)) return false;
      seen.add(p.seed);
      return true;
    })
  );
}

/** Les photos rangées hors de tout dossier existant. */
export function rootPhotos(src: AlbumSources): Photo[] {
  const ids = new Set(src.albums.map((a) => a.id));
  return byDate(src.photos.filter((p) => !p.albumId || !ids.has(p.albumId)));
}

/** Nombre total de photos et photo de couverture, sous-dossiers compris. */
export function albumSummary(
  album: GalleryAlbum,
  src: AlbumSources
): { count: number; cover?: Photo } {
  let count = 0;
  let cover: Photo | undefined;
  // descendantIds commence par le dossier lui-même : sa propre photo passe en premier
  for (const id of descendantIds(src.albums, album.id)) {
    const a = src.albums.find((x) => x.id === id);
    if (!a) continue;
    const photos = albumPhotos(a, src);
    count += photos.length;
    // couverture : la photo la plus récente
    cover ??= photos[photos.length - 1];
  }
  return { count, cover };
}
