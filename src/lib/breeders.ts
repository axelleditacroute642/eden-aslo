import { readBreeders } from "@/lib/store";
import type { PhotoPosition } from "@/lib/photo";

export type Breeder = {
  id: string;
  slug: string;
  name: string;
  sex: "Mâle" | "Femelle";
  role: "Reproductrice" | "Reproducteur" | "Future reproductrice" | "Futur reproducteur";
  status: "actif" | "retraité";
  ownership: "maison" | "externe";
  birthDate: string;
  pedigree: string;
  coat: {
    color: string;
    pattern: string;
    eyeColor: string;
    description: string;
  };
  description: string;
  photos: string[];
  photoPositions?: Record<string, PhotoPosition>;
  /** Tests génétiques et dépistages, affichés en tableau sur la fiche. */
  tests?: BreederTest[];
  /** Remarque sur les tests (ex. « réalisés avant la première saillie »). */
  testsNote?: string;
};

export type BreederTest = { name: string; result: string };

/**
 * Lit le champ texte de l'admin : une ligne par test au format « Nom : résultat ».
 * Les lignes sans « : » forment la remarque.
 */
export function parseTests(text: string): { tests: BreederTest[]; testsNote?: string } {
  const tests: BreederTest[] = [];
  const notes: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^[\s•\-*]+/, "").trim();
    if (!line) continue;
    const i = line.lastIndexOf(":");
    if (i > 0 && line.slice(i + 1).trim()) {
      tests.push({ name: line.slice(0, i).trim(), result: line.slice(i + 1).trim() });
    } else {
      notes.push(line.replace(/:$/, ""));
    }
  }
  return { tests, testsNote: notes.join(" ") || undefined };
}

export function formatTests(breeder: Pick<Breeder, "tests" | "testsNote">): string {
  return [
    ...(breeder.tests ?? []).map((t) => `${t.name} : ${t.result}`),
    ...(breeder.testsNote ? [breeder.testsNote] : []),
  ].join("\n");
}

/** Résultat rassurant (non porteur, négatif…) : affiché avec une coche verte. */
export function isGoodResult(result: string): boolean {
  return /^(n\s*\/\s*n|n[ée]gati(f|ve)s?|sain|normal|indemne)/i.test(result.trim());
}

export async function getBreederBySlug(slug: string): Promise<Breeder | undefined> {
  const breeders = await readBreeders();
  return breeders.find((b) => b.slug === slug);
}
