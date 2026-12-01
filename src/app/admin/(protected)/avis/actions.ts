"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { readReviews, writeReviews, type ManualReview } from "@/lib/store";
import { saveUploadedImage, deleteUploadedImage } from "@/lib/uploads";

async function readPhoto(formData: FormData) {
  const file = formData.get("photo");
  return file instanceof File ? saveUploadedImage(file, "avis") : null;
}

function readFields(formData: FormData) {
  const rating = Math.round(Number(formData.get("rating")));
  return {
    author: String(formData.get("author") ?? "").trim(),
    rating: Number.isFinite(rating) ? Math.min(5, Math.max(1, rating)) : 5,
    text: String(formData.get("text") ?? "").trim(),
    date: String(formData.get("date") ?? "").trim(),
  };
}

export async function addReview(formData: FormData) {
  const fields = readFields(formData);
  if (!fields.author) return;
  const reviews = await readReviews();
  const photo = await readPhoto(formData);
  const review: ManualReview = { id: randomUUID(), ...fields, photo: photo ?? undefined };
  await writeReviews([...reviews, review]);
  revalidatePath("/", "layout");
}

export async function updateReview(id: string, formData: FormData) {
  const fields = readFields(formData);
  if (!fields.author) return;
  const reviews = await readReviews();
  const current = reviews.find((r) => r.id === id);
  if (!current) return;
  const photo = await readPhoto(formData);
  const removePhoto = formData.get("removePhoto") === "on";
  const old = current.photo;
  const next = photo ?? (removePhoto ? undefined : old);
  await writeReviews(reviews.map((r) => (r.id === id ? { ...r, ...fields, photo: next } : r)));
  if (old && old !== next) await deleteUploadedImage(old);
  revalidatePath("/", "layout");
}

export async function deleteReview(id: string) {
  const reviews = await readReviews();
  const removed = reviews.find((r) => r.id === id);
  await writeReviews(reviews.filter((r) => r.id !== id));
  await deleteUploadedImage(removed?.photo);
  revalidatePath("/", "layout");
}
