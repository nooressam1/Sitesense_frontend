import type { AuditPage } from "@/lib/api/audit";
import { formatMs } from "@/lib/audit-metrics";

export function ScannedPagesList({ pages }: { pages: AuditPage[] }) {
  return (
    <details className="mt-6 border-t border-white/25 pt-4 text-sm">
      <summary className="cursor-pointer select-none font-medium text-white/90 hover:text-white">
        Scanned Pages ({pages.length})
      </summary>
      <ul className="mt-3 space-y-2">
        {pages.map((page) => {
          const lh = page.lighthouseRuns?.find((r) => r.status === "done");
          return (
            <li
              key={page.id}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs sm:flex-nowrap"
            >
              <span
                title={page.url}
                className="min-w-0 max-w-full truncate font-normal text-white/95"
              >
                {page.url}
              </span>
              <span className="shrink-0 text-white/70">
                {page.status === "skipped"
                  ? `Skipped${page.error ? ` (${page.error})` : ""}`
                  : page.status === "failed"
                    ? `Failed${page.error ? ` (${page.error})` : ""}`
                    : page.httpStatus
                      ? `HTTP ${page.httpStatus}`
                      : page.status}
                {lh?.performanceScore !== null &&
                lh?.performanceScore !== undefined
                  ? ` · Perf ${Math.round(lh.performanceScore)}`
                  : ""}
                {lh?.lcpMs !== null && lh?.lcpMs !== undefined
                  ? ` · LCP ${formatMs(lh.lcpMs)}`
                  : ""}
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
