import { readCache, writeCache } from "@/lib/store";

/**
 * Avis Google lus via l'API Google Places (New).
 * Variables d'environnement (Vercel) :
 *  - GOOGLE_PLACES_API_KEY : clé d'API Google Cloud (obligatoire)
 *  - GOOGLE_PLACE_ID       : identifiant de la fiche (facultatif : sinon la
 *                            fiche est cherchée par son nom)
 * Les avis sont gardés 12 h dans Redis pour limiter les appels à Google.
 * Google ne fournit que les 5 avis les plus pertinents.
 */

export type GoogleReview = {
  author: string;
  authorUrl?: string;
  authorPhoto?: string;
  rating: number;
  text: string;
  when: string;
  publishTime?: string;
  /** Photo jointe (avis saisis dans l'admin uniquement). */
  photo?: string;
};

export type GoogleReviews = {
  name?: string;
  rating?: number;
  count?: number;
  mapsUrl?: string;
  writeReviewUrl?: string;
  reviewsUrl?: string;
  reviews: GoogleReview[];
  fetchedAt: number;
};

const CACHE_KEY = "google-reviews.json";
const CACHE_TTL = 12 * 60 * 60 * 1000;
const SEARCH_QUERY = process.env.GOOGLE_PLACE_QUERY || "L'Eden d'Aslo chatterie Bengal Saint-Priest";

type PlaceResponse = {
  id?: string;
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: { writeAReviewUri?: string; reviewsUri?: string };
  reviews?: Array<{
    rating?: number;
    relativePublishTimeDescription?: string;
    publishTime?: string;
    text?: { text?: string };
    originalText?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }>;
};

async function findPlaceId(key: string): Promise<string | undefined> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id",
    },
    body: JSON.stringify({ textQuery: SEARCH_QUERY, languageCode: "fr", regionCode: "FR" }),
    cache: "no-store",
  });
  if (!res.ok) return undefined;
  const data = (await res.json()) as { places?: { id: string }[] };
  return data.places?.[0]?.id;
}

async function fetchFromGoogle(): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return null;
  const placeId = process.env.GOOGLE_PLACE_ID || (await findPlaceId(key));
  if (!placeId) return null;

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=fr&regionCode=FR`,
    {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask":
          "id,displayName,rating,userRatingCount,googleMapsUri,googleMapsLinks,reviews",
      },
      cache: "no-store",
    }
  );
  if (!res.ok) return null;
  const p = (await res.json()) as PlaceResponse;

  return {
    name: p.displayName?.text,
    rating: p.rating,
    count: p.userRatingCount,
    mapsUrl: p.googleMapsUri,
    writeReviewUrl: p.googleMapsLinks?.writeAReviewUri,
    reviewsUrl: p.googleMapsLinks?.reviewsUri ?? p.googleMapsUri,
    reviews: (p.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName ?? "Client Google",
        authorUrl: r.authorAttribution?.uri,
        authorPhoto: r.authorAttribution?.photoUri,
        rating: r.rating ?? 0,
        text: (r.originalText?.text ?? r.text?.text ?? "").trim(),
        when: r.relativePublishTimeDescription ?? "",
        publishTime: r.publishTime,
      }))
      .filter((r) => r.rating > 0),
    fetchedAt: Date.now(),
  };
}

export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const cached = await readCache<GoogleReviews>(CACHE_KEY);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) return cached;

  try {
    const fresh = await fetchFromGoogle();
    if (fresh) {
      await writeCache(CACHE_KEY, fresh);
      return fresh;
    }
  } catch {
    // Google injoignable : on garde les derniers avis connus
  }
  return cached;
}
