import { apiFetch, requestJson } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import type {
    AuditQuota,
    AuditReport,
    CreateScanResponse,
} from "./audit.types";

export { ApiError } from "./client";
export type {
    AuditFindingItem,
    AuditPage,
    AuditQuota,
    AuditReport,
    AuditScores,
    CreateScanResponse,
    FindingGroup,
    LighthouseRun,
    ScanStatus,
} from "./audit.types";

export function runAudit(url: string): Promise<CreateScanResponse> {
    return requestJson<CreateScanResponse>(
        API_ENDPOINTS.scans.create,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ startUrl: url }),
        },
        "Something went wrong while starting the audit.",
    );
}

export function getAudit(
    auditId: string,
    signal?: AbortSignal,
): Promise<AuditReport> {
    return requestJson<AuditReport>(
        API_ENDPOINTS.scans.byId(auditId),
        signal ? { signal } : undefined,
        "Something went wrong while fetching the audit.",
    );
}

export async function emailAudit(auditId: string, email: string): Promise<void> {
    await apiFetch(
        API_ENDPOINTS.scans.email(auditId),
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        },
        "Could not send the report.",
    );
}

export function getAuditQuota(): Promise<AuditQuota> {
    return requestJson<AuditQuota>(
        API_ENDPOINTS.scans.quota,
        undefined,
        "Something went wrong while checking daily audit limit.",
    );
}
