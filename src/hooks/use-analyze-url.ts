"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    ApiError,
    getAudit,
    getAuditQuota,
    runAudit,
    type AuditQuota,
    type AuditReport,
    type CreateScanResponse,
    type ScanStatus,
} from "@/lib/api/audit";

const TERMINAL_STATUSES = new Set<ScanStatus>(["completed", "failed", "cancelled"]);
const QUOTA_QUERY_KEY = ["audit-quota"] as const;

const FAST_POLL_MS = 2_000;
const MEDIUM_POLL_MS = 5_000;
const SLOW_POLL_MS = 10_000;
const FAST_PHASE_END_MS = 30_000;
const MEDIUM_PHASE_END_MS = 2 * 60_000;
const MAX_POLL_DURATION_MS = 10 * 60_000;

export function useAuditQuota() {
    return useQuery<AuditQuota, ApiError>({
        queryKey: QUOTA_QUERY_KEY,
        queryFn: getAuditQuota,
        retry: false,
    });
}

export function useAnalyzeUrl() {
    const queryClient = useQueryClient();

    return useMutation<CreateScanResponse, ApiError, string>({
        mutationFn: (url: string) => runAudit(url),
        onSettled: () => {
            void queryClient.invalidateQueries({ queryKey: QUOTA_QUERY_KEY });
        },
    });
}

type PollStage = "medium" | "slow" | "timeout";

export function useScanReport(auditId: string | null) {
    const [pollAttempt, setPollAttempt] = useState(0);
    const [pollStage, setPollStage] = useState<{
        key: string;
        stage: PollStage;
    } | null>(null);

    const pollKey = auditId ? `${auditId}:${pollAttempt}` : null;
    const currentStage =
        pollKey && pollStage?.key === pollKey ? pollStage.stage : "fast";
    const isTimedOut = currentStage === "timeout";

    const query = useQuery<AuditReport, ApiError>({
        queryKey: ["scan", auditId],
        queryFn: ({ signal }) => getAudit(auditId!, signal),
        enabled: Boolean(auditId),
        retry: (failureCount, error) => {
            if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
                return false;
            }
            return failureCount < 2;
        },
        refetchOnWindowFocus: (q) => {
            if (isTimedOut || q.state.status === "error") {
                return false;
            }
            const status = q.state.data?.status;
            if (status && TERMINAL_STATUSES.has(status)) {
                return false;
            }
            return true;
        },
        refetchInterval: (q) => {
            if (isTimedOut || q.state.status === "error") {
                return false;
            }
            const status = q.state.data?.status;
            if (status && TERMINAL_STATUSES.has(status)) {
                return false;
            }
            if (typeof document !== "undefined" && document.hidden) {
                return SLOW_POLL_MS;
            }
            if (currentStage === "slow") {
                return SLOW_POLL_MS;
            }
            if (currentStage === "medium") {
                return MEDIUM_POLL_MS;
            }
            return FAST_POLL_MS;
        },
        refetchIntervalInBackground: true,
    });

    const scanStatus = query.data?.status;
    const isTerminal = Boolean(scanStatus && TERMINAL_STATUSES.has(scanStatus));
    const shouldTrackPoll =
        Boolean(auditId) && !isTerminal && !query.isError && !isTimedOut;

    useEffect(() => {
        if (!shouldTrackPoll || !pollKey) {
            return;
        }

        const mediumTimer = window.setTimeout(() => {
            setPollStage({ key: pollKey, stage: "medium" });
        }, FAST_PHASE_END_MS);

        const slowTimer = window.setTimeout(() => {
            setPollStage({ key: pollKey, stage: "slow" });
        }, MEDIUM_PHASE_END_MS);

        const timeoutTimer = window.setTimeout(() => {
            setPollStage({ key: pollKey, stage: "timeout" });
        }, MAX_POLL_DURATION_MS);

        return () => {
            window.clearTimeout(mediumTimer);
            window.clearTimeout(slowTimer);
            window.clearTimeout(timeoutTimer);
        };
    }, [shouldTrackPoll, pollKey]);

    function resumePolling() {
        setPollAttempt((prev) => prev + 1);
        void query.refetch();
    }

    return {
        ...query,
        isTimedOut,
        resumePolling,
    };
}
