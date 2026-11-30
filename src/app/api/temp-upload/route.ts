import { timingSafeEqual } from "crypto";
import { Redis } from "@upstash/redis";
import { saveUploadedImage } from "@/lib/uploads";

/**
 * Route TEMPORAIRE pour envoyer un lot de photos vers Vercel Blob.
 * Inactive tant que la clé Redis `temp-upload-token` n'existe pas (elle expire
 * toute seule). À supprimer une fois l'envoi terminé.
 */
export async function POST(request: Request) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return new Response("Not found", { status: 404 });

  const expected = await new Redis({ url, token }).get<string>("temp-upload-token");
  const given = request.headers.get("x-upload-token") ?? "";
  if (
    !expected ||
    expected.length < 32 ||
    given.length !== expected.length ||
    !timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  ) {
    return new Response("Not found", { status: 404 });
  }

  const form = await request.formData();
  const file = form.get("photo");
  const subdir = String(form.get("subdir") ?? "gallery");
  if (!(file instanceof File) || !["gallery", "kittens", "breeders"].includes(subdir)) {
    return Response.json({ error: "fichier ou dossier invalide" }, { status: 400 });
  }

  const saved = await saveUploadedImage(file, subdir);
  if (!saved) return Response.json({ error: "format refusé" }, { status: 400 });
  return Response.json({ url: saved });
}
