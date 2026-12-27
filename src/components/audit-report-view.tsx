"use client";

import { useState } from "react";
import type { AuditReport } from "@/lib/api/audit";
import {
  filterFindingGroups,
  getCategoryCounts,
  getPageCoverageCounts,
} from "@/lib/audit-metrics";
import {
  downloadJsonReport,
  downloadPdfReport,
  formatCategoryLabel,
} from "@/lib/export-report";
import { AuditScoresGrid } from "./audit-report/audit-scores-grid";
import { FindingGroupCard } from "./audit-report/finding-group-card";
import { ScannedPagesList } from "./audit-report/scanned-pages-list";

export function AuditReportView({
  report,
  onOpenEmailModal,
}: {
  report: AuditReport;
  onOpenEmailModal?: () => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showAllIssues, setShowAllIssues] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const categories = getCategoryCounts(report.findingGroups);
  const filteredGroups = filterFindingGroups(
    report.findingGroups,
    selectedCategory,
  );
  const { gatedCount, auditedCount } = getPageCoverageCounts(
    report.pages,
    report.scores?.totalPages ?? 0,
  );

  async function handleDownloadPdf() {
    setIsExportingPdf(true);
    setExportError(null);
    try {
      await downloadPdfReport(report);
    } catch {
      setExportError(
        "Could not generate the PDF report. Please try again or export as JSON.",
      );
    } finally {
      setIsExportingPdf(false);
    }
  }

  return (
    <div className="w-full space-y-4 text-left text-white">
      <section className="w-full rounded-2xl border border-white/25 bg-zinc-950/35 p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-medium text-white">Audit Results</h2>
            <p className="mt-1 text-sm text-white/75">{report.rootUrl}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onOpenEmailModal && (
              <button
                type="button"
                onClick={onOpenEmailModal}
                className="cursor-pointer rounded-lg border border-white/25 bg-white/12 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/22"
              >
                Email Report
              </button>
            )}
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={() => void handleDownloadPdf()}
              className="cursor-pointer rounded-lg border border-white/25 bg-white/12 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/22 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExportingPdf ? "Preparing PDF..." : "Download Report (.pdf)"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (exportError) setExportError(null);
                downloadJsonReport(report);
              }}
              className="cursor-pointer rounded-lg border border-white/25 bg-white/12 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/22"
            >
              Export JSON
            </button>
          </div>
        </div>

        {exportError && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-red-300/35 bg-red-500/15 px-3.5 py-2 text-xs text-red-100"
          >
            {exportError}
          </p>
        )}

        {report.scores && (
          <AuditScoresGrid scores={report.scores} pages={report.pages} />
        )}

        <p className="mt-4 text-xs text-white/75">
          Scanned {report.scores?.totalPages ?? report.pages?.length ?? 0} page(s) with{" "}
          {report.findingGroups.length} finding group(s)
          {report.scores?.avgPerformance !== null &&
            report.scores?.avgPerformance !== undefined
            ? ` · Avg Lighthouse performance: ${Math.round(report.scores.avgPerformance)}`
            : ""}
          .
        </p>

        {gatedCount > 0 && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-amber-300/35 bg-amber-500/15 p-3.5 text-sm text-amber-100"
          >
            {gatedCount} page{gatedCount === 1 ? "" : "s"} require sign-in or
            block automated crawlers and {gatedCount === 1 ? "was" : "were"}{" "}
            skipped.{" "}
            {gatedCount >= auditedCount
              ? "Most of this site appears to be behind a login or gate, so this report covers only its public pages."
              : "This report covers only the publicly accessible pages."}
          </div>
        )}
      </section>

      <section className="w-full rounded-2xl border border-white/25 bg-zinc-950/35 p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-medium text-white">
            Issues &amp; Recommendations
          </h3>
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${selectedCategory === "all"
                  ? "bg-white text-zinc-900"
                  : "border border-white/25 bg-white/10 text-white/85 hover:bg-white/20"
                  }`}
              >
                All ({report.findingGroups.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${selectedCategory === cat.name
                    ? "bg-white text-zinc-900"
                    : "border border-white/25 bg-white/10 text-white/85 hover:bg-white/20"
                    }`}
                >
                  {formatCategoryLabel(cat.name)} ({cat.count})
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredGroups.length === 0 ? (
          <p className="mt-4 text-sm text-white/75">
            No issues found in this category.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {(showAllIssues ? filteredGroups : filteredGroups.slice(0, 6)).map(
              (group) => (
                <FindingGroupCard key={group.id} group={group} />
              ),
            )}
            {filteredGroups.length > 6 && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllIssues((prev) => !prev)}
                  className="cursor-pointer rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                >
                  {showAllIssues
                    ? "Show fewer issues"
                    : `Show all ${filteredGroups.length} issues`}
                </button>
              </div>
            )}
          </div>
        )}

        {report.pages && report.pages.length > 0 && (
          <ScannedPagesList pages={report.pages} />
        )}
      </section>
    </div>
  );
}
