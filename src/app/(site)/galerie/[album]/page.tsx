import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AnimatedSection from "@/components/AnimatedSection";
import Gallery from "@/components/Gallery";
import AlbumGrid from "@/components/AlbumGrid";
import { albumPhotos, albumTrail } from "@/lib/gallery";
import { albumCards, readAlbumSources } from "@/lib/gallery-data";

type Params = { params: Promise<{ album: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { album: slug } = await params;
  const src = await readAlbumSources();
  const album = src.albums.find((a) => a.slug === slug);
  if (!album) {
    return pageMetadata({
      title: "Dossier introuvable — L'Eden d'Aslo",
      description: "Ce dossier de la galerie n'existe plus ou l'adresse est incorrecte.",
      path: `/galerie/${slug}`,
      noIndex: true,
    });
  }
  const trail = albumTrail(src.albums, album).map((a) => a.title);
  return pageMetadata({
    title: `${trail.join(" — ")} — Galerie — L'Eden d'Aslo`,
    description:
      album.description ||
      `Photos « ${trail.join(" › ")} » : nos chats et chatons Bengal à la chatterie L'Eden d'Aslo.`,
    path: `/galerie/${album.slug}`,
  });
}

export default async function AlbumPage({ params }: Params) {
  const { album: slug } = await params;
  const src = await readAlbumSources();
  const album = src.albums.find((a) => a.slug === slug);
  if (!album) notFound();

  const trail = albumTrail(src.albums, album);
  const parent = trail.length > 1 ? trail[trail.length - 2] : undefined;
  const subAlbums = albumCards(src, album.id);
  const photos = albumPhotos(album, src);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <AnimatedSection>
        <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm">
          <Link href="/galerie" className="text-eden-rust hover:underline">
            Galerie
          </Link>
          {trail.map((a, i) => (
            <span key={a.id} className="flex items-center gap-1.5">
              <span className="text-eden-ink/30">›</span>
              {i === trail.length - 1 ? (
                <span className="text-eden-ink/60">{a.title}</span>
              ) : (
                <Link href={`/galerie/${a.slug}`} className="text-eden-rust hover:underline">
                  {a.title}
                </Link>
              )}
            </span>
          ))}
        </nav>

        <h1 className="font-heading text-4xl mb-3">{album.title}</h1>
        {album.description && (
          <p className="text-eden-ink/70 max-w-2xl mb-10 whitespace-pre-line">
            {album.description}
          </p>
        )}
        {!album.description && <div className="mb-8" />}
      </AnimatedSection>

      <AlbumGrid albums={subAlbums} />

      {photos.length > 0 && <Gallery photos={photos} showFilters={false} />}

      {photos.length === 0 && subAlbums.length === 0 && (
        <p className="text-eden-ink/50">Aucune photo dans ce dossier pour le moment.</p>
      )}

      <div className="mt-12">
        <Link
          href={parent ? `/galerie/${parent.slug}` : "/galerie"}
          className="inline-block text-sm text-eden-rust hover:translate-x-[-4px] transition-transform"
        >
          ← Retour à {parent ? parent.title : "la galerie"}
        </Link>
      </div>
    </div>
  );
}
