"use client";

import { Fragment, useState } from "react";
import { useAnalyzeUrl, useAuditQuota, useScanReport } from "@/hooks/use-analyze-url";
import { useAuditNotifications } from "@/hooks/use-audit-notifications";
import { AuditReportView } from "./audit-report-view";
import { EmailReportModal } from "./email-report-modal";
import { UrlInputForm } from "./url-input-form";

const STATUS_LABELS: Record<string, string> = {
    queued: "Queued — waiting for worker...",
    crawling: "Crawling pages...",
    analyzing: "Running audits & Lighthouse...",
    explaining: "Generating explanations...",
};

export function AuditWorkspace() {
    const [emailModalOpen, setEmailModalOpen] = useState(true);
    const {
        mutate,
        data: createdScan,
        error: submitError,
        isPending: isSubmitting,
    } = useAnalyzeUrl();

    const { data: quota } = useAuditQuota();

    const {
        data: report,
        error: pollError,
        isTimedOut,
        isFetching: isCheckingReport,
        resumePolling,
    } = useScanReport(createdScan?.auditId ?? null);

    const status = report?.status ?? createdScan?.status;
    const isRunning =
        isSubmitting ||
        Boolean(
            createdScan &&
            !pollError &&
            !isTimedOut &&
            status &&
            status !== "completed" &&
            status !== "failed" &&
            status !== "cancelled",
        );

    const errorMessage = submitError
        ? submitError.status === 429
            ? quota
                ? `Daily limit reached (${quota.limit}/${quota.limit} audits used today). Try again tomorrow.`
                : "Daily audit limit reached. Try again tomorrow."
            : submitError.message
        : pollError
            ? pollError.status === 429
                ? "Too many status requests. Please wait a moment and check again."
                : pollError.message
            : report?.status === "failed"
                ? (report.error ?? "Audit failed.")
                : null;
    const { permission, requestPermission } = useAuditNotifications({
        report,
        isRunning,
    });

    return (
        <div className="flex w-full max-w-4xl flex-col items-center gap-6">
            <div className="flex w-full flex-col items-center gap-2">
                <UrlInputForm
                    onSubmit={(url) => {
                        setEmailModalOpen(true);
                        mutate(url);
                    }}
                    isPending={isRunning}
                />
                {quota && (
                    <p className="text-xs font-medium text-white/80 drop-shadow-sm">
                        {quota.remaining} of {quota.limit} tries left today
                    </p>
                )}
            </div>

            {isRunning && (
                <div className="flex flex-col items-center gap-2">
                        <p
                            role="status"
                            aria-live="polite"
                            className="text-sm font-medium text-white/90 drop-shadow-sm"
                        >
                            {(status && STATUS_LABELS[status]) ?? "Running audit, this may take a moment..."}
                        </p>
                        {permission === "default" && (
                            <button
                                type="button"
                                onClick={() => void requestPermission()}
                                className="cursor-pointer rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                            >
                                Notify me when ready
                            </button>
                        )}
                        {permission === "granted" && (
                            <p className="text-xs text-white/75 drop-shadow-sm">
                                Desktop notification enabled — we&apos;ll alert you when it&apos;s done.
                            </p>
                        )}
                        {permission === "denied" && (
                            <p className="text-xs text-white/75 drop-shadow-sm">
                                Desktop notifications are blocked in your browser settings.
                            </p>
                        )}
                </div>
            )}

            {errorMessage && (
                <div
                    role="alert"
                    className="flex w-full max-w-2xl items-center gap-3 rounded-2xl border border-white/30 bg-white/8 px-4 py-3 text-left text-sm text-white shadow-lg backdrop-blur-xs"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="shrink-0 text-red-500"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="2"
                        />
                        <path
                            d="M15 9L9 15M9 9L15 15"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                    <span className="flex-1">{errorMessage}</span>
                    {pollError && !submitError && (
                        <button
                            type="button"
                            disabled={isCheckingReport}
                            onClick={resumePolling}
                            className="shrink-0 cursor-pointer rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isCheckingReport ? "Checking..." : "Check status again"}
                        </button>
                    )}
                </div>
            )}

            {report?.status === "cancelled" && !errorMessage && (
                <div
                    role="status"
                    className="flex w-full max-w-2xl items-center gap-3 rounded-2xl border border-amber-300/35 bg-amber-500/15 px-4 py-3 text-left text-sm text-amber-100 shadow-lg backdrop-blur-xs"
                >
                    <span>{report.error ?? "This audit was cancelled."}</span>
                </div>
            )}

            {isTimedOut && !errorMessage && (
                <div
                    role="status"
                    className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/35 bg-amber-500/15 px-4 py-3 text-left text-sm text-amber-100 shadow-lg backdrop-blur-xs"
                >
                    <span>
                        Live updates were paused because this audit is taking longer than expected.
                    </span>
                    <button
                        type="button"
                        disabled={isCheckingReport}
                        onClick={resumePolling}
                        className="shrink-0 cursor-pointer rounded-lg border border-amber-200/35 bg-amber-400/15 px-3 py-1.5 text-xs font-medium text-amber-50 transition-colors hover:bg-amber-400/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isCheckingReport ? "Checking..." : "Check status again"}
                    </button>
                </div>
            )}

            {report?.status === "completed" && (
                <Fragment key={report.id}>
                    <EmailReportModal
                        auditId={report.id}
                        open={emailModalOpen}
                        onClose={() => setEmailModalOpen(false)}
                    />
                    <AuditReportView
                        report={report}
                        onOpenEmailModal={
                            !emailModalOpen
                                ? () => setEmailModalOpen(true)
                                : undefined
                        }
                    />
                </Fragment>
            )}
        </div>
    );
}