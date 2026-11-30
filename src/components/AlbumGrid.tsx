import Link from "next/link";
import PlaceholderPhoto from "./PlaceholderPhoto";
import type { Photo } from "./Gallery";

export type AlbumCardData = {
  slug: string;
  title: string;
  count: number;
  subAlbums: number;
  cover?: Photo;
};

function countLabel(count: number, subAlbums: number) {
  const parts = [];
  if (subAlbums > 0) parts.push(`${subAlbums} dossier${subAlbums > 1 ? "s" : ""}`);
  parts.push(`${count} photo${count > 1 ? "s" : ""}`);
  return parts.join(" · ");
}

export default function AlbumGrid({ albums }: { albums: AlbumCardData[] }) {
  if (albums.length === 0) return null;
  return (
    <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 mb-12">
      {albums.map((a) => (
        <Link
          key={a.slug}
          href={`/galerie/${a.slug}`}
          className="group block rounded-xl overflow-hidden bg-white border border-eden-gold/20 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <div className="relative overflow-hidden">
            <div className="transition-transform duration-500 group-hover:scale-105">
              <PlaceholderPhoto
                seed={a.cover?.seed ?? `album-${a.slug}`}
                position={a.cover?.position}
                rounded=""
                className="aspect-square"
              />
            </div>
            <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-eden-ink/60 px-2.5 py-1 text-[11px] text-eden-cream backdrop-blur-sm">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
                <path d="M3 6a2 2 0 0 1 2-2h4.6a2 2 0 0 1 1.4.6L12.4 6H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" />
              </svg>
              Dossier
            </span>
          </div>
          <div className="p-3.5">
            <h2 className="font-heading text-lg leading-tight">{a.title}</h2>
            <p className="mt-0.5 text-xs text-eden-ink/55">{countLabel(a.count, a.subAlbums)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
