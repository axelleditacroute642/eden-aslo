import { readReviews, type ManualReview } from "@/lib/store";
import { addReview, updateReview, deleteReview } from "./actions";
import SubmitButton from "@/components/admin/SubmitButton";
import ConfirmDeleteButton from "@/components/admin/ConfirmDeleteButton";
import {
  pageTitleClass,
  cardClass,
  sectionTitleClass,
  labelClass,
  inputClass,
  textareaClass,
} from "@/components/admin/ui";

const fileInputClass =
  "block w-full text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs file:font-medium hover:file:bg-slate-200";

function ReviewFields({ review, prefix }: { review?: ManualReview; prefix: string }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label className={labelClass} htmlFor={`${prefix}-author`}>
            Nom de la personne
          </label>
          <input
            id={`${prefix}-author`}
            name="author"
            required
            defaultValue={review?.author}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`${prefix}-rating`}>
            Note
          </label>
          <select
            id={`${prefix}-rating`}
            name="rating"
            defaultValue={String(review?.rating ?? 5)}
            className={inputClass}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n}/5)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor={`${prefix}-date`}>
            Date de l&apos;avis
          </label>
          <input
            id={`${prefix}-date`}
            name="date"
            type="date"
            defaultValue={review?.date}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor={`${prefix}-text`}>
          Texte de l&apos;avis
        </label>
        <textarea
          id={`${prefix}-text`}
          name="text"
          rows={4}
          defaultValue={review?.text}
          className={textareaClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${prefix}-photo`}>
          {review?.photo ? "Remplacer la photo" : "Photo (facultative)"}
        </label>
        {review?.photo && (
          <div className="mb-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={review.photo} alt="" className="h-20 w-20 rounded-md object-cover" />
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" name="removePhoto" /> Retirer la photo
            </label>
          </div>
        )}
        <input
          id={`${prefix}-photo`}
          name="photo"
          type="file"
          accept="image/*"
          className={fileInputClass}
        />
      </div>
    </>
  );
}

export default async function AdminAvisPage() {
  const reviews = await readReviews();

  return (
    <div className="max-w-3xl">
      <h1 className={pageTitleClass}>Avis</h1>
      <p className="text-sm text-slate-600 mb-6">
        Copiez ici vos avis Google (nom, note, texte et date) : ils s&apos;affichent
        sur la page Avis du site. Quand la clé Google sera configurée, les avis
        Google s&apos;ajouteront automatiquement en plus de ceux-ci.
      </p>

      <section className="mb-10">
        <h2 className={sectionTitleClass}>Ajouter un avis</h2>
        <form action={addReview} className={`${cardClass} space-y-3`}>
          <ReviewFields prefix="new" />
          <SubmitButton>Ajouter</SubmitButton>
        </form>
      </section>

      <h2 className={sectionTitleClass}>Avis affichés ({reviews.length})</h2>
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className={`${cardClass} space-y-3`}>
            <form action={updateReview.bind(null, review.id)} className="space-y-3">
              <ReviewFields review={review} prefix={review.id} />
              <SubmitButton>Enregistrer</SubmitButton>
            </form>
            <form action={deleteReview.bind(null, review.id)} className="border-t border-slate-100 pt-3">
              <ConfirmDeleteButton label="Supprimer cet avis" />
            </form>
          </div>
        ))}
        {reviews.length === 0 && (
          <p className="text-sm text-slate-400">Aucun avis pour le moment.</p>
        )}
      </div>
    </div>
  );
}
