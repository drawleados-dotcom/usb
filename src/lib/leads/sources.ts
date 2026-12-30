/** How a visitor arrived, noted on their first page. */
export type Visit = { source: string; medium: string; campaign: string; click: string; referrer: string };
export type SourceRule = { id: number; terms: string; fixed: string | null };

export const splitTerms = (terms: string) =>
  terms.split(/[,\n]/).map((term) => term.trim().toLowerCase()).filter(Boolean);

/** An ad click beats the link's utm_source, which beats the website they came from. */
export function matchSource(sources: SourceRule[], visit: Visit): number | null {
  const find = (test: (term: string) => boolean) => sources.find((source) => splitTerms(source.terms).some(test))?.id;
  const fixed = (name: string) => sources.find((source) => source.fixed === name)?.id ?? null;
  const [click, source, referrer] = [visit.click, visit.source, visit.referrer].map((value) => value.trim().toLowerCase());

  if (click) {
    const match = find((term) => term === click);
    if (match) return match;
  }
  if (source) return find((term) => term === source) ?? fixed("other");
  if (referrer) return find((term) => term.includes(".") && `.${referrer}`.includes(`.${term}`)) ?? fixed("other");
  return fixed("direct");
}
