export type ScanStatus =
    | "queued"
    | "crawling"
    | "analyzing"
    | "explaining"
    | "completed"
    | "failed"
    | "cancelled";

export interface CreateScanResponse {
    auditId: string;
    jobId: string;
    startUrl: string;
    status: ScanStatus;
}

export interface AuditScores {
    overallScore: number;
    accessibilityScore: number;
    seoScore: number;
    designScore: number;
    totalPages: number;
    findingGroups: number;
    seoFindings: number;
    axeFindings: number;
    customFindings: number;
    lighthouseRuns: number;
    avgPerformance: number | null;
}

export interface AuditFindingItem {
    id: string;
    source: string;
    ruleId: string;
    category: string;
    severity: string;
    selector: string | null;
    htmlSnippet: string | null;
    isSitewide: boolean;
    evidence: {
        pageUrl?: string;
        affectedUrls?: string[];
    } | null;
}

export interface LighthouseRun {
    id: string;
    formFactor: string;
    status: string;
    error: string | null;
    performanceScore: number | null;
    lcpMs: number | null;
    fcpMs: number | null;
    tbtMs: number | null;
    cls: string | number | null;
    speedIndexMs: number | null;
}

export interface AuditPage {
    id: string;
    url: string;
    httpStatus: number | null;
    title: string | null;
    status: string;
    error?: string | null;
    redirectedTo?: string | null;
    lighthouseSelected: boolean;
    lighthouseRuns?: LighthouseRun[];
}

export interface FindingGroup {
    id: string;
    source: string;
    ruleId: string;
    category: string;
    severity: string;
    help: string | null;
    helpUrl: string | null;
    occurrenceCount: number;
    pagesAffected: number;
    priorityScore?: string | number | null;
    explanation: string | null;
    suggestedFix: string | null;
    userImpact: string | null;
    findings?: AuditFindingItem[];
}

export interface AuditReport {
    id: string;
    rootUrl: string;
    status: ScanStatus;
    scores: AuditScores | null;
    error: string | null;
    createdAt: string;
    startedAt: string | null;
    finishedAt: string | null;
    findingGroups: FindingGroup[];
    pages?: AuditPage[];
}

export interface AuditQuota {
    allowed: boolean;
    limit: number;
    remaining: number;
    resetAtMs: number;
    retryAfterSeconds: number;
}
