import type { AuditReport } from "@/lib/api/audit";
import { getSafeFilenameSlug } from "@/lib/url";

export function formatCategoryLabel(category: string): string {
  if (category.toLowerCase() === "seo") return "SEO";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function sanitizeForPdf(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, "--")
    .replace(/\u2013/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u2194/g, "<->")
    .replace(/\u21D2/g, "=>")
    .replace(/\u2265/g, ">=")
    .replace(/\u2264/g, "<=")
    .replace(/\u2260/g, "!=")
    .replace(/\u00D7/g, "x")
    .replace(/\u2022/g, "-")
    .replace(/[\u2713\u2714]/g, "[OK]")
    .replace(/[\u2717\u2715]/g, "[X]")
    .replace(/\u00A0/g, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[^\t\n\x20-\x7E\xA0-\xFF]/g, "");
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJsonReport(report: AuditReport): void {
  const slug = getSafeFilenameSlug(report.rootUrl);
  triggerDownload(
    `sitesense-report-${slug}.json`,
    JSON.stringify(report, null, 2),
    "application/json;charset=utf-8",
  );
}

export async function downloadPdfReport(report: AuditReport): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (heightNeeded: number) => {
    if (y + heightNeeded > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeWrapped = (
    text: string,
    options: {
      fontSize?: number;
      bold?: boolean;
      color?: [number, number, number];
      gapAfter?: number;
    } = {},
  ) => {
    const {
      fontSize = 10,
      bold = false,
      color = [39, 39, 42],
      gapAfter = 6,
    } = options;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);

    const lines = doc.splitTextToSize(sanitizeForPdf(text), maxWidth) as string[];
    const lineHeight = fontSize * 1.35;
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += gapAfter;
  };

  writeWrapped("SiteSense Audit Report", {
    fontSize: 18,
    bold: true,
    color: [24, 24, 27],
    gapAfter: 4,
  });
  writeWrapped(`URL: ${report.rootUrl}`, {
    fontSize: 10,
    color: [82, 82, 91],
    gapAfter: 2,
  });
  writeWrapped(
    `Audit ID: ${report.id}  |  Completed: ${report.finishedAt ?? report.createdAt}`,
    { fontSize: 9, color: [113, 113, 122], gapAfter: 12 },
  );

  if (report.scores) {
    writeWrapped("Scores Summary", {
      fontSize: 13,
      bold: true,
      color: [24, 24, 27],
      gapAfter: 4,
    });
    const perfText =
      report.scores.avgPerformance !== null
        ? `  |  Performance: ${Math.round(report.scores.avgPerformance)}`
        : "";
    writeWrapped(
      `Overall: ${Math.round(report.scores.overallScore)}  |  Accessibility: ${Math.round(report.scores.accessibilityScore)}  |  SEO: ${Math.round(report.scores.seoScore)}  |  Design: ${Math.round(report.scores.designScore)}${perfText}`,
      { fontSize: 10, bold: true, gapAfter: 4 },
    );
    writeWrapped(
      `Pages Scanned: ${report.scores.totalPages}  |  Finding Groups: ${report.scores.findingGroups}`,
      { fontSize: 9.5, color: [82, 82, 91], gapAfter: 14 },
    );
  }

  writeWrapped("Findings & Recommendations", {
    fontSize: 13,
    bold: true,
    color: [24, 24, 27],
    gapAfter: 8,
  });

  if (report.findingGroups.length === 0) {
    writeWrapped("No issues were found.", { fontSize: 10 });
  } else {
    for (const [index, group] of report.findingGroups.entries()) {
      ensureSpace(48);
      writeWrapped(`${index + 1}. ${group.help ?? group.ruleId}`, {
        fontSize: 11,
        bold: true,
        color: [24, 24, 27],
        gapAfter: 3,
      });
      writeWrapped(
        `${formatCategoryLabel(group.category)} · ${group.severity.toUpperCase()} · ${group.source}:${group.ruleId} · ${group.occurrenceCount} occurrence(s) on ${group.pagesAffected} page(s)`,
        { fontSize: 8.5, color: [113, 113, 122], gapAfter: 4 },
      );
      if (group.explanation) {
        writeWrapped(`What's happening: ${group.explanation}`, {
          fontSize: 9.5,
          gapAfter: 4,
        });
      }
      if (group.userImpact) {
        writeWrapped(`User impact: ${group.userImpact}`, {
          fontSize: 9.5,
          gapAfter: 4,
        });
      }
      if (group.suggestedFix) {
        writeWrapped(`How to fix: ${group.suggestedFix}`, {
          fontSize: 9.5,
          color: [6, 95, 70],
          gapAfter: 6,
        });
      }
      y += 4;
    }
  }

  const slug = getSafeFilenameSlug(report.rootUrl);
  doc.save(`sitesense-report-${slug}.pdf`);
}
