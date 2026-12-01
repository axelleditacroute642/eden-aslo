import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import AnimatedSection from "@/components/AnimatedSection";
import { getGoogleReviews, type GoogleReview } from "@/lib/google-reviews";
import { readReviews } from "@/lib/store";

function monthLabel(date: string) {
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

const normalize = (s: string) => s.trim().toLowerCase();

export const metadata: Metadata = pageMetadata({
  title: "Avis — L'Eden d'Aslo",
  description:
    "Les avis Google des familles qui ont adopté un chaton Bengal à la chatterie L'Eden d'Aslo, à Saint Priest (69).",
  path: "/avis",
});

const FALLBACK_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("L'Eden d'Aslo chatterie Bengal Saint-Priest");

const STAR_PATH =
  "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} sur 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.round(Math.max(0, Math.min(1, value - i + 1)) * 100);
        const id = `star-fill-${fill}`;
        return (
          <svg key={i} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
            <defs>
              <linearGradient id={id}>
                <stop offset={`${fill}%`} stopColor="#E0A526" />
                <stop offset={`${fill}%`} stopColor="#E5E0D5" />
              </linearGradient>
            </defs>
            <path fill={`url(#${id})`} d={STAR_PATH} />
          </svg>
        );
      })}
    </span>
  );
}

function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function ReviewCard({ review }: { review: GoogleReview }) {
  return (
    <article className="flex h-full flex-col rounded-xl bg-white border border-eden-gold/20 p-6">
      <div className="flex items-center gap-3">
        {review.authorPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={review.authorPhoto}
            alt=""
            width={40}
            height={40}
            referrerPolicy="no-referrer"
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-eden-green text-eden-gold-light font-heading">
            {review.author.charAt(0)}
          </span>
        )}
        <div className="min-w-0">
          {review.authorUrl ? (
            <a
              href={review.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-eden-rust transition-colors"
            >
              {review.author}
            </a>
          ) : (
            <p className="font-medium">{review.author}</p>
          )}
          <p className="text-xs text-eden-ink/50">{review.when}</p>
        </div>
        <span className="ml-auto" title="Avis Google">
          <GoogleMark />
        </span>
      </div>
      <div className="mt-3">
        <Stars value={review.rating} />
      </div>
      {review.text && (
        <p className="mt-3 text-sm leading-relaxed text-eden-ink/80 whitespace-pre-line">
          {review.text}
        </p>
      )}
      {review.photo && (
        <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-lg">
          <Image
            src={review.photo}
            alt={`Photo partagée par ${review.author}`}
            fill
            sizes="(min-width: 768px) 440px, 100vw"
            className="object-cover"
          />
        </div>
      )}
    </article>
  );
}

export default async function AvisPage() {
  const [data, manual] = await Promise.all([getGoogleReviews(), readReviews()]);
  const reviewsUrl = data?.reviewsUrl ?? data?.mapsUrl ?? FALLBACK_MAPS_URL;
  const writeUrl = data?.writeReviewUrl ?? data?.mapsUrl ?? FALLBACK_MAPS_URL;
  const googleReviews = data?.reviews ?? [];
  const googleAuthors = new Set(googleReviews.map((r) => normalize(r.author)));
  const manualReviews: GoogleReview[] = [...manual]
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .filter((r) => !googleAuthors.has(normalize(r.author)))
    .map((r) => ({
      author: r.author,
      rating: r.rating,
      text: r.text,
      when: monthLabel(r.date),
      photo: r.photo,
    }));
  const reviews = [...googleReviews, ...manualReviews];

  // note globale : celle de Google, sinon la moyenne des avis saisis
  const rating =
    data?.rating ??
    (manual.length ? manual.reduce((sum, r) => sum + r.rating, 0) / manual.length : undefined);
  const count = data?.count ?? manual.length;

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <AnimatedSection>
        <h1 className="font-heading text-4xl mb-3">Avis</h1>
        <p className="text-eden-ink/70 max-w-2xl mb-10">
          Ce que les familles de nos chatons disent de L&apos;Eden d&apos;Aslo.
          Merci à toutes celles et ceux qui ont pris le temps de partager leur
          expérience !
        </p>
      </AnimatedSection>

      <AnimatedSection delay={0.05}>
        <div className="mb-10 flex flex-col gap-5 rounded-xl bg-eden-cream-soft border border-eden-gold/20 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <GoogleMark size={32} />
            {rating ? (
              <div>
                <p className="flex items-center gap-3">
                  <span className="font-heading text-3xl">
                    {rating.toLocaleString("fr-FR", {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </span>
                  <Stars value={rating} size={20} />
                </p>
                <p className="text-sm text-eden-ink/60">{count} avis sur Google</p>
              </div>
            ) : (
              <p className="text-eden-ink/70">Retrouvez tous nos avis sur Google.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-eden-green px-5 py-2.5 text-sm text-eden-green hover:bg-eden-green hover:text-eden-cream-soft transition-colors"
            >
              Voir tous les avis
            </a>
            <a
              href={writeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-eden-green px-5 py-2.5 text-sm text-eden-cream-soft hover:bg-eden-green/90 transition-colors"
            >
              Laisser un avis
            </a>
          </div>
        </div>
      </AnimatedSection>

      {reviews.length > 0 && (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {reviews.map((review, i) => (
              <AnimatedSection key={`${review.author}-${i}`} delay={0.05 * i}>
                <ReviewCard review={review} />
              </AnimatedSection>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-eden-ink/50">
            Avis publiés sur Google.
          </p>
        </>
      )}
    </div>
  );
}
