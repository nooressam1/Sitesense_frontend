export type UrlValidationResult =
    | { ok: true; url: string }
    | { ok: false; error: string };

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);
const MAX_URL_LENGTH = 2048;
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

function isPrivateOrReservedIpv4(host: string): boolean {
    const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (!match) return false;

    const octets = match.slice(1).map(Number);
    if (octets.some((n) => n > 255)) return false;

    const [a, b, c] = octets;
    return (
        a === 0 ||
        a === 10 ||
        (a === 100 && b >= 64 && b <= 127) ||
        a === 127 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 0 && c === 0) ||
        (a === 192 && b === 0 && c === 2) ||
        (a === 192 && b === 88 && c === 99) ||
        (a === 192 && b === 168) ||
        (a === 198 && (b === 18 || b === 19)) ||
        (a === 198 && b === 51 && c === 100) ||
        (a === 203 && b === 0 && c === 113) ||
        a >= 224
    );
}

function isBlockedHostname(hostname: string): boolean {
    const host = hostname
        .toLowerCase()
        .replace(/^\[|\]$/g, "")
        .replace(/\.$/, "");

    if (
        host === "localhost" ||
        host.endsWith(".localhost") ||
        host.endsWith(".local") ||
        host.endsWith(".internal")
    ) {
        return true;
    }

    // Block IPv6 literals (::1, ::, fe80::, fc00::/7, ::ffff:127.0.0.1, etc.)
    if (host.includes(":")) {
        return true;
    }

    return isPrivateOrReservedIpv4(host);
}

type SafeUrlParseResult =
    | { ok: true; url: URL }
    | { ok: false; error: string };

function parseSafeHttpUrl(
    rawInput: string,
    { prependHttps = false }: { prependHttps?: boolean } = {},
): SafeUrlParseResult {
    const trimmed = rawInput.trim();

    if (!trimmed) {
        return { ok: false, error: "Please enter a URL." };
    }

    if (trimmed.length > MAX_URL_LENGTH) {
        return {
            ok: false,
            error: "URL is too long (maximum 2048 characters).",
        };
    }

    if (CONTROL_CHAR_REGEX.test(trimmed)) {
        return { ok: false, error: "URL contains invalid characters." };
    }

    // Only prepend https:// if the user didn't type any protocol at all.
    // Checking /^[a-zA-Z][a-zA-Z\d+\-.]*:/ ensures "javascript:alert(1)" isn't
    // turned into "https://javascript:alert(1)".
    const hasProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
    const candidate =
        prependHttps && !hasProtocol ? `https://${trimmed}` : trimmed;

    let parsed: URL;
    try {
        parsed = new URL(candidate);
    } catch {
        return {
            ok: false,
            error: "Please enter a valid URL (e.g. https://example.com).",
        };
    }

    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
        return {
            ok: false,
            error: "Only http:// and https:// URLs are supported.",
        };
    }

    if (parsed.username || parsed.password) {
        return {
            ok: false,
            error: "URLs with embedded credentials are not allowed.",
        };
    }

    return { ok: true, url: parsed };
}

export function validateUrl(rawInput: string): UrlValidationResult {
    const result = parseSafeHttpUrl(rawInput, { prependHttps: true });
    if (!result.ok) {
        return result;
    }

    const parsed = result.url;

    if (isBlockedHostname(parsed.hostname)) {
        return {
            ok: false,
            error: "Local and private network URLs cannot be audited.",
        };
    }

    // Basic check that the hostname looks like a real domain (e.g. has a dot)
    if (
        !parsed.hostname.includes(".") ||
        parsed.hostname.startsWith(".") ||
        parsed.hostname.endsWith(".") ||
        parsed.hostname.includes("..")
    ) {
        return {
            ok: false,
            error: "Please enter a full domain (e.g. example.com).",
        };
    }

    return { ok: true, url: parsed.href };
}

export function toSafeHref(raw: string | null | undefined): string | null {
    if (!raw) return null;
    const result = parseSafeHttpUrl(raw);
    return result.ok ? result.url.href : null;
}

export function getSafeFilenameSlug(rawUrl: string): string {
    let hostname: string;
    try {
        hostname = new URL(rawUrl).hostname;
    } catch {
        return "audit";
    }

    const slug = hostname
        .replace(/[^a-z0-9.-]/gi, "_")
        .replace(/\.{2,}/g, ".")
        .replace(/^[._]+|[._]+$/g, "")
        .slice(0, 100);

    return slug || "audit";
}
