import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AnimatedSection from "@/components/AnimatedSection";
import BreederCard from "@/components/BreederCard";
import { readBreeders } from "@/lib/store";
import type { Breeder } from "@/lib/breeders";

export const metadata: Metadata = pageMetadata({
  title: "Nos reproducteurs — L'Eden d'Aslo",
  description:
    "Les mâles et femelles Bengal reproducteurs de L'Eden d'Aslo : pedigree, robe, caractère et photos de chaque chat de l'élevage.",
  path: "/reproducteurs",
});

function BreederGroup({ breeders }: { breeders: Breeder[] }) {
  const actifs = breeders.filter((b) => b.status === "actif");
  const retraites = breeders.filter((b) => b.status === "retraité");

  return (
    <>
      {actifs.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {actifs.map((b, i) => (
            <AnimatedSection key={b.id} delay={(i % 3) * 0.08}>
              <BreederCard breeder={b} />
            </AnimatedSection>
          ))}
        </div>
      ) : (
        <p className="text-eden-ink/50">Aucun reproducteur à afficher pour le moment.</p>
      )}

      {retraites.length > 0 && (
        <div className="mt-16 pt-10 border-t border-eden-gold/20">
          <h2 className="font-heading text-2xl mb-6">Anciens reproducteurs</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {retraites.map((b, i) => (
              <AnimatedSection key={b.id} delay={(i % 3) * 0.08}>
                <BreederCard breeder={b} />
              </AnimatedSection>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default async function ReproducteursPage() {
  const breeders = await readBreeders();
  const mine = breeders.filter((b) => (b.ownership ?? "maison") === "maison");
  const external = breeders.filter((b) => b.ownership === "externe");

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <AnimatedSection>
        <h1 className="font-heading text-4xl mb-3">Nos reproducteurs</h1>
        <p className="text-eden-ink/70 max-w-2xl mb-10">
          Découvrez les chats à l&apos;origine de nos portées : pedigree,
          robe et tempérament de chacun.
        </p>
      </AnimatedSection>

      <AnimatedSection>
        <h2 className="font-heading text-3xl mb-6">Mes chats</h2>
      </AnimatedSection>
      <BreederGroup breeders={mine} />

      <div className="mt-16 pt-10 border-t border-eden-gold/20">
        <AnimatedSection>
          <h2 className="font-heading text-3xl mb-3">Saillies externes</h2>
          <p className="text-eden-ink/70 max-w-2xl mb-10">
            Chats extérieurs à notre chatterie sollicités pour certaines de
            nos portées.
          </p>
        </AnimatedSection>
        {external.length > 0 ? (
          <BreederGroup breeders={external} />
        ) : (
          <p className="text-eden-ink/50">Aucune saillie externe pour le moment.</p>
        )}
      </div>
    </div>
  );
}
