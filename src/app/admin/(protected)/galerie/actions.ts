"use server";

import { revalidatePath } from "next/cache";
import { readGallery, writeGallery, readGalleryAlbums, writeGalleryAlbums } from "@/lib/store";
import { saveUploadedImage, deleteUploadedImage } from "@/lib/uploads";
import { descendantIds, todayIso, uniqueAlbumSlug, type GalleryAlbum } from "@/lib/gallery";

function readTakenAt(formData: FormData): string | undefined {
  const v = String(formData.get("takenAt") ?? "").trim();
  return /^d{4}-d{2}-d{2}$/.test(v) ? v : undefined;
}

function readAlbumId(formData: FormData): string | undefined {
  return String(formData.get("albumId") ?? "") || undefined;
}

function readAlbumFields(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || undefined,
    parentId: String(formData.get("parentId") ?? "") || undefined,
    linkedKittenId: String(formData.get("linkedKittenId") ?? "") || undefined,
    linkedBreederId: String(formData.get("linkedBreederId") ?? "") || undefined,
  };
}

export async function addGalleryAlbum(formData: FormData) {
  const albums = await readGalleryAlbums();
  const fields = readAlbumFields(formData);
  if (!fields.title) return;

  const album: GalleryAlbum = {
    id: `a-${Date.now()}`,
    slug: uniqueAlbumSlug(fields.title, albums),
    ...fields,
  };
  if (album.parentId && !albums.some((a) => a.id === album.parentId)) album.parentId = undefined;

  await writeGalleryAlbums([...albums, album]);
  revalidatePath("/", "layout");
}

export async function updateGalleryAlbum(id: string, formData: FormData) {
  const albums = await readGalleryAlbums();
  const index = albums.findIndex((a) => a.id === id);
  if (index === -1) return;
  const fields = readAlbumFields(formData);
  if (!fields.title) return;

  // un dossier ne peut pas être rangé dans lui-même ni dans un de ses sous-dossiers
  if (fields.parentId && descendantIds(albums, id).has(fields.parentId)) {
    fields.parentId = albums[index].parentId;
  }

  albums[index] = {
    ...albums[index],
    ...fields,
    slug:
      fields.title === albums[index].title
        ? albums[index].slug
        : uniqueAlbumSlug(fields.title, albums, id),
  };

  await writeGalleryAlbums(albums);
  revalidatePath("/", "layout");
}

/** Supprime le dossier : ses photos et sous-dossiers remontent dans le dossier parent. */
export async function deleteGalleryAlbum(id: string) {
  const albums = await readGalleryAlbums();
  const album = albums.find((a) => a.id === id);
  if (!album) return;

  const gallery = await readGallery();
  for (const p of gallery) {
    if (p.albumId === id) p.albumId = album.parentId;
  }
  const remaining = albums
    .filter((a) => a.id !== id)
    .map((a) => (a.parentId === id ? { ...a, parentId: album.parentId } : a));

  await writeGallery(gallery);
  await writeGalleryAlbums(remaining);
  revalidatePath("/", "layout");
}

function readPhotoPosition(formData: FormData) {
  const x = Number(formData.get("posX"));
  const y = Number(formData.get("posY"));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  const zoom = Number(formData.get("posZoom"));
  return {
    x: Math.min(100, Math.max(0, Math.round(x))),
    y: Math.min(100, Math.max(0, Math.round(y))),
    zoom: Number.isFinite(zoom) ? Math.min(3, Math.max(1, zoom)) : 1,
  };
}

export async function addGalleryPhoto(formData: FormData) {
  const gallery = await readGallery();
  const file = formData.get("photo");
  if (!(file instanceof File)) return;

  const url = await saveUploadedImage(file, "gallery");
  if (!url) return;

  gallery.push({
    id: `g-${Date.now()}`,
    seed: url,
    caption: String(formData.get("caption") ?? ""),
    category: (String(formData.get("category") ?? "actuel") as "actuel" | "ancien"),
    type: (String(formData.get("type") ?? "chat") as "chat" | "chaton"),
    albumId: readAlbumId(formData),
    takenAt: readTakenAt(formData) ?? todayIso(),
  });

  await writeGallery(gallery);
  revalidatePath("/", "layout");
}

export async function updateGalleryPhoto(id: string, formData: FormData) {
  const gallery = await readGallery();
  const index = gallery.findIndex((p) => p.id === id);
  if (index === -1) return;

  let replaced: string | undefined;
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    const url = await saveUploadedImage(file, "gallery");
    if (url) {
      replaced = gallery[index].seed;
      gallery[index].seed = url;
      gallery[index].position = undefined;
    }
  } else {
    gallery[index].position = readPhotoPosition(formData) ?? gallery[index].position;
  }

  gallery[index].caption = String(formData.get("caption") ?? gallery[index].caption);
  gallery[index].category = (String(formData.get("category") ?? gallery[index].category) as "actuel" | "ancien");
  gallery[index].type = (String(formData.get("type") ?? gallery[index].type) as "chat" | "chaton");
  if (formData.has("albumId")) gallery[index].albumId = readAlbumId(formData);
  if (formData.has("takenAt")) gallery[index].takenAt = readTakenAt(formData);

  await writeGallery(gallery);
  await deleteUploadedImage(replaced);
  revalidatePath("/", "layout");
}

export async function deleteGalleryPhoto(id: string) {
  const gallery = await readGallery();
  const photo = gallery.find((p) => p.id === id);
  if (!photo) return;

  await writeGallery(gallery.filter((p) => p.id !== id));
  await deleteUploadedImage(photo.seed);
  revalidatePath("/", "layout");
}
