import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AnimatedSection from "@/components/AnimatedSection";
import Gallery, { type Photo } from "@/components/Gallery";
import { readGallery } from "@/lib/store";

export const metadata: Metadata = pageMetadata({
  title: "Galerie — L'Eden d'Aslo",
  description:
    "Galerie photos de nos chats et chatons Bengal : robes rosettes et marbrées, portées et moments de vie à la chatterie L'Eden d'Aslo.",
  path: "/galerie",
});

export default async function GaleriePage() {
  const galleryData = await readGallery();
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <AnimatedSection>
        <h1 className="font-heading text-4xl mb-3">Galerie</h1>
        <p className="text-eden-ink/70 max-w-2xl mb-10">
          Une exposition de nos chats et chatons, passés et actuels — cliquez
          sur une photo pour l&apos;agrandir.
        </p>
      </AnimatedSection>

      <Gallery photos={galleryData as Photo[]} />
    </div>
  );
}
