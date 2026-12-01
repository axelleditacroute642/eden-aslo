import { readBreeders, readGallery, readGalleryAlbums, readKittens } from "@/lib/store";
import {
  addGalleryPhoto,
  updateGalleryPhoto,
  deleteGalleryPhoto,
  addGalleryAlbum,
  updateGalleryAlbum,
  deleteGalleryAlbum,
} from "./actions";
import SubmitButton from "@/components/admin/SubmitButton";
import ConfirmDeleteButton from "@/components/admin/ConfirmDeleteButton";
import PlaceholderPhoto from "@/components/PlaceholderPhoto";
import PhotoPositionEditor from "@/components/admin/PhotoPositionEditor";
import { pageTitleClass, cardClass, sectionTitleClass, labelClass, inputClass } from "@/components/admin/ui";
import { albumTrail, byDate, childAlbums, type GalleryAlbum } from "@/lib/gallery";
import type { Photo } from "@/components/Gallery";
import type { Kitten } from "@/lib/kittens";
import type { Breeder } from "@/lib/breeders";

const fileInputClass =
  "block w-full text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs file:font-medium hover:file:bg-slate-200";

function isRealPhoto(seed: string): boolean {
  return seed?.startsWith("/uploads/") || seed?.startsWith("http");
}

/** Les dossiers dans l'ordre de l'arborescence, avec leur chemin complet. */
function orderedAlbums(albums: GalleryAlbum[]): { album: GalleryAlbum; path: string; depth: number }[] {
  const result: { album: GalleryAlbum; path: string; depth: number }[] = [];
  const walk = (parentId: string | undefined, depth: number) => {
    for (const a of childAlbums(albums, parentId)) {
      if (result.some((r) => r.album.id === a.id)) continue;
      result.push({
        album: a,
        path: albumTrail(albums, a).map((x) => x.title).join(" › "),
        depth,
      });
      walk(a.id, depth + 1);
    }
  };
  walk(undefined, 0);
  return result;
}

function AlbumSelect({
  name,
  defaultValue,
  options,
  rootLabel,
  id,
}: {
  name: string;
  defaultValue?: string;
  options: { album: GalleryAlbum; path: string }[];
  rootLabel: string;
  id?: string;
}) {
  return (
    <select id={id} name={name} defaultValue={defaultValue ?? ""} className={inputClass}>
      <option value="">{rootLabel}</option>
      {options.map(({ album, path }) => (
        <option key={album.id} value={album.id}>
          {path}
        </option>
      ))}
    </select>
  );
}

function PhotoCard({
  p,
  albumOptions,
}: {
  p: Photo;
  albumOptions: { album: GalleryAlbum; path: string }[];
}) {
  return (
    <form action={updateGalleryPhoto.bind(null, p.id)} className={`${cardClass} space-y-2`}>
      {isRealPhoto(p.seed) ? (
        <PhotoPositionEditor
          src={p.seed}
          nameX="posX"
          nameY="posY"
          nameZoom="posZoom"
          defaultX={p.position?.x ?? 50}
          defaultY={p.position?.y ?? 50}
          defaultZoom={p.position?.zoom ?? 1}
          aspect="1 / 1"
        />
      ) : (
        <PlaceholderPhoto seed={p.seed} rounded="rounded-md" className="aspect-square" />
      )}
      <input name="caption" defaultValue={p.caption} placeholder="Légende" className={inputClass} />
      <label className="flex items-center gap-2 text-xs text-slate-500">
        Date de la photo
        <input
          type="date"
          name="takenAt"
          defaultValue={p.takenAt?.slice(0, 10)}
          className={inputClass}
        />
      </label>
      <AlbumSelect
        name="albumId"
        defaultValue={p.albumId}
        options={albumOptions}
        rootLabel="📁 Galerie (hors dossier)"
      />
      <div className="flex gap-2">
        <select name="category" defaultValue={p.category} className={inputClass}>
          <option value="actuel">Actuel</option>
          <option value="ancien">Ancien</option>
        </select>
        <select name="type" defaultValue={p.type} className={inputClass}>
          <option value="chat">Chat</option>
          <option value="chaton">Chaton</option>
        </select>
      </div>
      <input type="file" name="photo" accept="image/*" className={fileInputClass} />
      <div className="flex items-center justify-between pt-1">
        <SubmitButton
          className="text-sm rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
          pendingLabel="…"
        >
          Enregistrer
        </SubmitButton>
        <ConfirmDeleteButton
          formAction={deleteGalleryPhoto.bind(null, p.id)}
          label="Supprimer"
          confirmLabel="Confirmer ?"
          className="text-xs text-red-600 hover:text-red-700 font-medium"
        />
      </div>
    </form>
  );
}

function LinkSelects({
  album,
  kittens,
  breeders,
}: {
  album?: GalleryAlbum;
  kittens: Kitten[];
  breeders: Breeder[];
}) {
  return (
    <>
      <div>
        <label className={labelClass}>Photos d&apos;un chaton (optionnel)</label>
        <select name="linkedKittenId" defaultValue={album?.linkedKittenId ?? ""} className={inputClass}>
          <option value="">— Aucun —</option>
          {kittens.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name.trim()}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Photos d&apos;un reproducteur (optionnel)</label>
        <select name="linkedBreederId" defaultValue={album?.linkedBreederId ?? ""} className={inputClass}>
          <option value="">— Aucun —</option>
          {breeders.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

export default async function AdminGaleriePage() {
  const [gallery, albums, kittens, breeders] = await Promise.all([
    readGallery(),
    readGalleryAlbums(),
    readKittens(),
    readBreeders(),
  ]);
  const albumOptions = orderedAlbums(albums);
  const albumIds = new Set(albums.map((a) => a.id));
  const loosePhotos = byDate(gallery.filter((p) => !p.albumId || !albumIds.has(p.albumId)));


  return (
    <div>
      <h1 className={pageTitleClass}>Galerie</h1>

      {/* ---------- Dossiers ---------- */}
      <div className={`${cardClass} mb-6`}>
        <p className={sectionTitleClass}>Dossiers</p>
        <p className="text-sm text-slate-500 mb-4">
          Rangez les photos par dossiers (par exemple une portée, avec un sous-dossier par chaton).
          Un dossier relié à un chaton ou à un reproducteur affiche automatiquement les photos de
          sa fiche, en plus des photos que vous y rangez.
        </p>

        {albumOptions.length > 0 && (
          <div className="space-y-3 mb-6">
            {albumOptions.map(({ album, depth }) => (
              <details
                key={album.id}
                className="rounded-lg border border-slate-200"
                style={{ marginLeft: `${depth * 1.5}rem` }}
              >
                <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium text-slate-800">
                  📁 {album.title}
                  <span className="ml-2 font-normal text-slate-400">
                    {gallery.filter((p) => p.albumId === album.id).length} photo(s) rangée(s)
                    {album.linkedKittenId || album.linkedBreederId ? " + photos de la fiche liée" : ""}
                  </span>
                </summary>
                <form
                  action={updateGalleryAlbum.bind(null, album.id)}
                  className="grid gap-3 sm:grid-cols-2 border-t border-slate-200 p-4"
                >
                  <div>
                    <label className={labelClass}>Nom du dossier</label>
                    <input name="title" defaultValue={album.title} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Rangé dans</label>
                    <AlbumSelect
                      name="parentId"
                      defaultValue={album.parentId}
                      options={albumOptions.filter((o) => o.album.id !== album.id)}
                      rootLabel="Galerie (premier niveau)"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Description (optionnel)</label>
                    <textarea
                      name="description"
                      defaultValue={album.description ?? ""}
                      rows={2}
                      className={inputClass}
                    />
                  </div>
                  <LinkSelects album={album} kittens={kittens} breeders={breeders} />
                  <div className="sm:col-span-2 flex items-center justify-between">
                    <SubmitButton
                      className="text-sm rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
                      pendingLabel="…"
                    >
                      Enregistrer le dossier
                    </SubmitButton>
                    <ConfirmDeleteButton
                      formAction={deleteGalleryAlbum.bind(null, album.id)}
                      label="Supprimer le dossier"
                      confirmLabel="Confirmer ? (les photos sont conservées)"
                      className="text-xs text-red-600 hover:text-red-700 font-medium"
                    />
                  </div>
                </form>
              </details>
            ))}
          </div>
        )}

        <details className="rounded-lg border border-dashed border-slate-300">
          <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium text-slate-700">
            + Nouveau dossier
          </summary>
          <form action={addGalleryAlbum} className="grid gap-3 sm:grid-cols-2 border-t border-slate-200 p-4">
            <div>
              <label className={labelClass} htmlFor="new-album-title">Nom du dossier</label>
              <input id="new-album-title" name="title" required className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="new-album-parent">Rangé dans</label>
              <AlbumSelect
                id="new-album-parent"
                name="parentId"
                options={albumOptions}
                rootLabel="Galerie (premier niveau)"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="new-album-description">Description (optionnel)</label>
              <textarea id="new-album-description" name="description" rows={2} className={inputClass} />
            </div>
            <LinkSelects kittens={kittens} breeders={breeders} />
            <div className="sm:col-span-2">
              <SubmitButton pendingLabel="Création…">Créer le dossier</SubmitButton>
            </div>
          </form>
        </details>
      </div>

      {/* ---------- Ajout de photo ---------- */}
      <div className={`${cardClass} mb-6`}>
        <p className={sectionTitleClass}>Ajouter une photo</p>
        <form action={addGalleryPhoto} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="photo">Photo</label>
            <input id="photo" name="photo" type="file" accept="image/*" required className={fileInputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="caption">Légende</label>
            <input id="caption" name="caption" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="takenAt">
              Date de la photo <span className="font-normal text-slate-400">(sinon : aujourd&apos;hui)</span>
            </label>
            <input id="takenAt" name="takenAt" type="date" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="albumId">Dossier</label>
            <AlbumSelect
              id="albumId"
              name="albumId"
              options={albumOptions}
              rootLabel="Galerie (hors dossier)"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="category">Catégorie</label>
            <select id="category" name="category" defaultValue="actuel" className={inputClass}>
              <option value="actuel">Actuel</option>
              <option value="ancien">Ancien</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="type">Type</label>
            <select id="type" name="type" defaultValue="chat" className={inputClass}>
              <option value="chat">Chat</option>
              <option value="chaton">Chaton</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <SubmitButton pendingLabel="Envoi…">+ Ajouter la photo</SubmitButton>
          </div>
        </form>
      </div>

      {/* ---------- Photos, groupées par dossier ---------- */}
      {[
        { key: "root", title: "Galerie (hors dossier)", photos: loosePhotos },
        ...albumOptions.map(({ album, path }) => ({
          key: album.id,
          title: path,
          photos: byDate(gallery.filter((p) => p.albumId === album.id)),
        })),
      ]
        .filter((group) => group.photos.length > 0)
        .map((group) => (
          <section key={group.key} className="mb-8">
            <h2 className="text-sm font-semibold text-slate-600 mb-3">📁 {group.title}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.photos.map((p) => (
                <PhotoCard key={p.id} p={p} albumOptions={albumOptions} />
              ))}
            </div>
          </section>
        ))}
      {gallery.length === 0 && (
        <p className="text-sm text-slate-400">Aucune photo pour le moment.</p>
      )}
    </div>
  );
}
