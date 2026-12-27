"use client";

import { useState } from "react";
import type { FindingGroup } from "@/lib/api/audit";
import { formatCategoryLabel } from "@/lib/export-report";
import { toSafeHref } from "@/lib/url";

const DEFAULT_SEVERITY = {
  label: "Minor",
  textClass: "text-white/65",
  kind: "info" as const,
};

const SEVERITY_CONFIG = new Map<
  string,
  { label: string; textClass: string; kind: "critical" | "warning" | "info" }
>([
  ["critical", { label: "Critical", textClass: "text-red-300", kind: "critical" }],
  ["serious", { label: "Important", textClass: "text-orange-300", kind: "warning" }],
  ["moderate", { label: "Moderate", textClass: "text-amber-300", kind: "warning" }],
  ["minor", DEFAULT_SEVERITY],
]);

function SeverityIcon({ kind }: { kind: "critical" | "warning" | "info" }) {
  if (kind === "critical") {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path
          d="M15 9L9 15M9 9L15 15"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "warning") {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M12 3.5L21 19.5H3L12 3.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M12 10V14M12 17H12.01"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 11V16M12 8H12.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FindingGroupCard({ group }: { group: FindingGroup }) {
  const [expanded, setExpanded] = useState(false);
  const severity =
    SEVERITY_CONFIG.get(group.severity.toLowerCase()) ?? DEFAULT_SEVERITY;
  const sampleFindings = group.findings?.slice(0, 5) ?? [];
  const safeHelpUrl = toSafeHref(group.helpUrl);

  return (
    <article className="rounded-xl border border-white/20 bg-white/10 text-white/90 transition-colors hover:bg-white/14">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full cursor-pointer flex-col gap-2 p-4 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      >
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <span
            className={`inline-flex w-22 shrink-0 items-center gap-1.5 text-xs font-medium ${severity.textClass}`}
          >
            <SeverityIcon kind={severity.kind} />
            {severity.label}
          </span>
          <h3 className="min-w-0 flex-1 text-sm font-normal text-white/95 sm:text-base">
            {group.help ?? group.ruleId}
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-xs font-normal text-white/85">
            {formatCategoryLabel(group.category)}
          </span>
          <span className="text-xs text-white/65">
            {group.pagesAffected} page{group.pagesAffected === 1 ? "" : "s"}
          </span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={`shrink-0 text-white/60 transition-transform ${expanded ? "rotate-180" : ""}`}
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-white/15 px-4 pb-4 pt-3 text-sm leading-relaxed">
          {group.explanation && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-white/60">
                What&apos;s happening
              </p>
              <p className="mt-0.5 text-white/90">{group.explanation}</p>
            </div>
          )}

          {group.userImpact && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-white/60">
                User impact
              </p>
              <p className="mt-0.5 text-white/90">{group.userImpact}</p>
            </div>
          )}

          {group.suggestedFix && (
            <div className="rounded-lg border border-emerald-300/30 bg-emerald-500/15 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-emerald-200">
                How to fix
              </p>
              <p className="mt-1 whitespace-pre-wrap text-emerald-50">
                {group.suggestedFix}
              </p>
            </div>
          )}

          {(sampleFindings.length > 0 || Boolean(safeHelpUrl)) && (
            <details className="text-xs text-white/75">
              <summary className="cursor-pointer select-none font-medium text-white/85 hover:text-white">
                View technical details ({group.occurrenceCount} occurrence
                {group.occurrenceCount === 1 ? "" : "s"} · {group.source}:
                {group.ruleId})
              </summary>
              <div className="mt-2 space-y-2 border-t border-white/15 pt-2">
                {safeHelpUrl && (
                  <p>
                    Reference:{" "}
                    <a
                      href={safeHelpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-white"
                    >
                      {safeHelpUrl}
                    </a>
                  </p>
                )}
                {sampleFindings.map((finding) => (
                  <div
                    key={finding.id}
                    className="rounded-lg border border-white/15 bg-black/25 p-2.5"
                  >
                    {finding.evidence?.pageUrl && (
                      <p className="truncate font-medium text-white/90">
                        Page: {finding.evidence.pageUrl}
                      </p>
                    )}
                    {finding.selector && (
                      <p className="mt-1 truncate font-mono text-[11px] text-white/65">
                        Selector: {finding.selector}
                      </p>
                    )}
                    {finding.htmlSnippet && (
                      <pre className="mt-1 overflow-x-auto rounded bg-black/35 p-1.5 font-mono text-[11px] text-white/90">
                        {finding.htmlSnippet}
                      </pre>
                    )}
                  </div>
                ))}
                {(group.findings?.length ?? 0) > sampleFindings.length && (
                  <p className="text-white/65">
                    Showing {sampleFindings.length} of {group.findings?.length}{" "}
                    recorded instances.
                  </p>
                )}
              </div>
            </details>
          )}
        </div>
      )}
    </article>
  );
}
