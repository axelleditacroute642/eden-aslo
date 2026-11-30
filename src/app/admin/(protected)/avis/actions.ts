"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { readReviews, writeReviews, type ManualReview } from "@/lib/store";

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
  const review: ManualReview = { id: randomUUID(), ...fields };
  await writeReviews([...reviews, review]);
  revalidatePath("/", "layout");
}

export async function updateReview(id: string, formData: FormData) {
  const fields = readFields(formData);
  if (!fields.author) return;
  const reviews = await readReviews();
  await writeReviews(reviews.map((r) => (r.id === id ? { ...r, ...fields } : r)));
  revalidatePath("/", "layout");
}

export async function deleteReview(id: string) {
  const reviews = await readReviews();
  await writeReviews(reviews.filter((r) => r.id !== id));
  revalidatePath("/", "layout");
}
