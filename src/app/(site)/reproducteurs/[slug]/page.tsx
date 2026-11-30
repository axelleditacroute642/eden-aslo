import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AnimatedSection from "@/components/AnimatedSection";
import PhotoCarousel from "@/components/PhotoCarousel";
import { getAgeLabel, formatBirthDate } from "@/lib/kittens";
import { getBreederBySlug, isGoodResult } from "@/lib/breeders";
import { coatLabel, pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const breeder = await getBreederBySlug(slug);
  if (!breeder) {
    return pageMetadata({
      title: "Reproducteur introuvable — L'Eden d'Aslo",
      description: "Ce reproducteur n'existe pas ou l'adresse est incorrecte.",
      path: `/reproducteurs/${slug}`,
      noIndex: true,
    });
  }
  const robe = coatLabel(breeder.coat);
  const description =
    `${breeder.name}, ${breeder.role.toLowerCase()} Bengal de la chatterie L'Eden d'Aslo` +
    (robe ? ` : robe ${robe}, pedigree et photos.` : " : pedigree et photos.");

  return pageMetadata({
    title: `${breeder.name} — ${breeder.role} Bengal — L'Eden d'Aslo`,
    description,
    path: `/reproducteurs/${breeder.slug}`,
  });
}

export default async function BreederPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const breeder = await getBreederBySlug(slug);
  if (!breeder) notFound();

  const characteristics = (
    [
      ["Sexe", breeder.sex],
      ["Rôle", breeder.role],
      ["Date de naissance", breeder.birthDate ? `${formatBirthDate(breeder.birthDate)} (${getAgeLabel(breeder.birthDate)})` : ""],
      ["Pedigree", breeder.pedigree],
      ["Robe", breeder.coat.color],
      ["Motif", breeder.coat.pattern],
      ["Yeux", breeder.coat.eyeColor],
    ] as const
  ).filter(([, value]) => value?.trim());
  const tests = breeder.tests ?? [];

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <AnimatedSection>
        <Link
          href="/reproducteurs"
          className="inline-block text-sm text-eden-rust mb-6 hover:translate-x-[-4px] transition-transform"
        >
          ← Retour aux reproducteurs
        </Link>
      </AnimatedSection>

      <div className="grid gap-10 lg:grid-cols-2">
        <AnimatedSection>
          <PhotoCarousel
            photos={breeder.photos}
            positions={breeder.photoPositions}
            label={breeder.name}
            aspect="aspect-square"
            className="shadow-lg"
          />
        </AnimatedSection>

        <AnimatedSection delay={0.1}>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-heading text-4xl">{breeder.name}</h1>
            <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-full bg-eden-green text-eden-cream">
              {breeder.role}
            </span>
            {breeder.status === "retraité" && (
              <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-full border border-eden-ink/20 text-eden-ink/60">
                Retraité(e)
              </span>
            )}
            {breeder.ownership === "externe" && (
              <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-full border border-eden-ink/20 text-eden-ink/60">
                Saillie externe
              </span>
            )}
          </div>
          <p className="mt-1 text-eden-ink/60">
            {breeder.sex}
            {breeder.birthDate && (
              <>
                {" "}
                · {getAgeLabel(breeder.birthDate)} · né(e) le{" "}
                {formatBirthDate(breeder.birthDate)}
              </>
            )}
          </p>

          <p className="mt-6 leading-relaxed text-eden-ink/80">
            {breeder.description}
          </p>

          {characteristics.length > 0 && (
            <section className="mt-8 rounded-xl border border-eden-gold/25 bg-white overflow-hidden">
              <h2 className="px-5 py-3 font-heading text-lg bg-eden-cream-soft border-b border-eden-gold/20">
                Caractéristiques
              </h2>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-eden-gold/15">
                  {characteristics.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="w-2/5 px-5 py-2.5 text-left font-normal text-eden-ink/55">
                        {label}
                      </th>
                      <td className="px-5 py-2.5 text-eden-ink">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {breeder.coat.description.trim() && (
                <p className="px-5 py-4 border-t border-eden-gold/15 text-sm text-eden-ink/70 leading-relaxed">
                  {breeder.coat.description}
                </p>
              )}
            </section>
          )}

          {(tests.length > 0 || breeder.testsNote) && (
            <section className="mt-6 rounded-xl border border-eden-gold/25 bg-white overflow-hidden">
              <h2 className="px-5 py-3 font-heading text-lg bg-eden-cream-soft border-b border-eden-gold/20">
                Santé &amp; tests
              </h2>
              {tests.length > 0 && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider text-eden-ink/45">
                      <th scope="col" className="px-5 pt-3 pb-1.5 text-left font-medium">Test</th>
                      <th scope="col" className="px-5 pt-3 pb-1.5 text-right font-medium">Résultat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-eden-gold/15">
                    {tests.map((t) => (
                      <tr key={t.name}>
                        <td className="px-5 py-2.5 text-eden-ink">{t.name}</td>
                        <td className="px-5 py-2.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              isGoodResult(t.result)
                                ? "bg-eden-green/10 text-eden-green"
                                : "bg-eden-gold/15 text-eden-ink/80"
                            }`}
                          >
                            {isGoodResult(t.result) && <span aria-hidden="true">✓</span>}
                            {t.result}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {breeder.testsNote && (
                <p
                  className={`px-5 py-3 text-sm text-eden-ink/65 italic ${
                    tests.length > 0 ? "border-t border-eden-gold/15" : ""
                  }`}
                >
                  {breeder.testsNote}
                </p>
              )}
            </section>
          )}
        </AnimatedSection>
      </div>
    </div>
  );
}
