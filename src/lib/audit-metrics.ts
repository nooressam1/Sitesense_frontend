import type {
  AuditPage,
  AuditScores,
  FindingGroup,
  LighthouseRun,
} from "@/lib/api/audit";

export type VitalRating = "good" | "moderate" | "poor";

export interface VitalMetric {
  label: string;
  hint: string;
  display: string;
  rating: VitalRating;
}

export interface ScoreBreakdownItem {
  label: string;
  value: number;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export function clampScore(value: number): number {
  return Math.round(Math.max(0, Math.min(100, value)));
}

export function formatMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
}

export function getScoreBreakdown(scores: AuditScores): ScoreBreakdownItem[] {
  return [
    { label: "Accessibility", value: clampScore(scores.accessibilityScore) },
    { label: "SEO", value: clampScore(scores.seoScore) },
    { label: "Design & AI Slop", value: clampScore(scores.designScore) },
    ...(scores.avgPerformance !== null
      ? [{ label: "Performance", value: clampScore(scores.avgPerformance) }]
      : []),
  ];
}

function averageMetric(
  runs: LighthouseRun[],
  pick: (r: LighthouseRun) => number | string | null,
): number | null {
  const values = runs
    .map((r) => {
      const raw = pick(r);
      if (raw === null || raw === undefined) return null;
      const num = typeof raw === "string" ? Number(raw) : raw;
      return Number.isFinite(num) ? num : null;
    })
    .filter((v): v is number => v !== null);

  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function rateThreshold(
  value: number,
  goodMax: number,
  moderateMax: number,
): VitalRating {
  if (value <= goodMax) return "good";
  if (value <= moderateMax) return "moderate";
  return "poor";
}

export function extractVitals(pages?: AuditPage[]): VitalMetric[] {
  if (!pages?.length) return [];
  const doneRuns = pages.flatMap((p) =>
    (p.lighthouseRuns ?? []).filter((r) => r.status === "done"),
  );
  if (doneRuns.length === 0) return [];

  const vitals: VitalMetric[] = [];
  const lcp = averageMetric(doneRuns, (r) => r.lcpMs);
  if (lcp !== null) {
    vitals.push({
      label: "Page Load (LCP)",
      hint: "Main content visible",
      display: formatMs(lcp),
      rating: rateThreshold(lcp, 2500, 4000),
    });
  }

  const fcp = averageMetric(doneRuns, (r) => r.fcpMs);
  if (fcp !== null) {
    vitals.push({
      label: "First Paint (FCP)",
      hint: "Initial response",
      display: formatMs(fcp),
      rating: rateThreshold(fcp, 1800, 3000),
    });
  }

  const tbt = averageMetric(doneRuns, (r) => r.tbtMs);
  if (tbt !== null) {
    vitals.push({
      label: "Responsiveness (TBT)",
      hint: "Input delay",
      display: `${Math.round(tbt)}ms`,
      rating: rateThreshold(tbt, 200, 600),
    });
  }

  const cls = averageMetric(doneRuns, (r) => r.cls);
  if (cls !== null) {
    vitals.push({
      label: "Visual Stability (CLS)",
      hint: "Layout shift",
      display: cls.toFixed(2),
      rating: rateThreshold(cls, 0.1, 0.25),
    });
  }

  return vitals;
}

export function getCategoryCounts(
  findingGroups: FindingGroup[],
): CategoryCount[] {
  const counts = new Map<string, number>();
  for (const group of findingGroups) {
    const cat = group.category.toLowerCase();
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([name, count]) => ({
    name,
    count,
  }));
}

export function filterFindingGroups(
  findingGroups: FindingGroup[],
  selectedCategory: string,
): FindingGroup[] {
  if (selectedCategory === "all") return findingGroups;
  return findingGroups.filter(
    (g) => g.category.toLowerCase() === selectedCategory,
  );
}

export function getPageCoverageCounts(
  pages: AuditPage[] | undefined,
  fallbackTotalPages = 0,
): { gatedCount: number; auditedCount: number } {
  const gatedCount =
    pages?.filter((p) => p.status === "skipped" && Boolean(p.error)).length ??
    0;
  const auditedCount =
    pages?.filter((p) => p.status === "done").length ?? fallbackTotalPages;

  return { gatedCount, auditedCount };
}
