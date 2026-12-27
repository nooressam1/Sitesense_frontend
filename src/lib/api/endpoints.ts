const envBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!envBaseUrl && process.env.NODE_ENV === "production") {
    throw new Error(
        "NEXT_PUBLIC_API_URL environment variable must be set in production.",
    );
}

const rawBaseUrl = envBaseUrl || "http://localhost:4000";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export const API_ENDPOINTS = {
    scans: {
        create: `${API_BASE_URL}/scans`,
        quota: `${API_BASE_URL}/scans/quota`,
        byId: (id: string) => `${API_BASE_URL}/scans/${encodeURIComponent(id)}`,
        email: (id: string) =>
            `${API_BASE_URL}/scans/${encodeURIComponent(id)}/email`,
    },
} as const;
