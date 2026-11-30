import { readBreeders, readGallery, readGalleryAlbums, readKittens } from "@/lib/store";
import { albumSummary, childAlbums, type AlbumSources, type GalleryAlbum } from "@/lib/gallery";
import type { AlbumCardData } from "@/components/AlbumGrid";

export async function readAlbumSources(): Promise<AlbumSources> {
  const [albums, photos, kittens, breeders] = await Promise.all([
    readGalleryAlbums(),
    readGallery(),
    readKittens(),
    readBreeders(),
  ]);
  return { albums, photos, kittens, breeders };
}

/** Les cartes des sous-dossiers de `parentId` (racine si absent), dossiers vides masqués. */
export function albumCards(src: AlbumSources, parentId?: string): AlbumCardData[] {
  return childAlbums(src.albums, parentId)
    .map((a: GalleryAlbum) => {
      const { count, cover } = albumSummary(a, src);
      return {
        slug: a.slug,
        title: a.title,
        count,
        cover,
        subAlbums: childAlbums(src.albums, a.id).filter((c) => albumSummary(c, src).count > 0)
          .length,
      };
    })
    .filter((a) => a.count > 0);
}
