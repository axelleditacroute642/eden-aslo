import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AnimatedSection from "@/components/AnimatedSection";
import Gallery from "@/components/Gallery";
import AlbumGrid from "@/components/AlbumGrid";
import { rootPhotos } from "@/lib/gallery";
import { albumCards, readAlbumSources } from "@/lib/gallery-data";

export const metadata: Metadata = pageMetadata({
  title: "Galerie — L'Eden d'Aslo",
  description:
    "Galerie photos de nos chats et chatons Bengal : robes rosettes et marbrées, portées et moments de vie à la chatterie L'Eden d'Aslo.",
  path: "/galerie",
});

export default async function GaleriePage() {
  const src = await readAlbumSources();
  const albums = albumCards(src);
  const photos = rootPhotos(src);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <AnimatedSection>
        <h1 className="font-heading text-4xl mb-3">Galerie</h1>
        <p className="text-eden-ink/70 max-w-2xl mb-10">
          Une exposition de nos chats et chatons, passés et actuels — ouvrez un
          dossier ou cliquez sur une photo pour l&apos;agrandir.
        </p>
      </AnimatedSection>

      <AlbumGrid albums={albums} />

      {photos.length > 0 && <Gallery photos={photos} showFilters={albums.length === 0} />}
    </div>
  );
}
