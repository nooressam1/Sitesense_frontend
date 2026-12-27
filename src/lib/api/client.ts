const DEFAULT_TIMEOUT_MS = 15_000;

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

async function parseError(response: Response, fallback: string): Promise<ApiError> {
    const body = await response.json().catch(() => null);
    const rawMessage = body?.message;
    const message = Array.isArray(rawMessage)
        ? rawMessage.join(", ")
        : typeof rawMessage === "string"
            ? rawMessage
            : response.status === 429
                ? "Too many requests. Please wait a moment and try again."
                : fallback;

    return new ApiError(message, response.status);
}

/** Performs a fetch request with a timeout and throws a parsed `ApiError` on failure or non-2xx responses. */
export async function apiFetch(
    input: RequestInfo | URL,
    init: RequestInit | undefined,
    fallbackError: string,
    timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
    const controller = new AbortController();
    const externalSignal = init?.signal ?? undefined;
    let timedOut = false;

    const onExternalAbort = () => {
        controller.abort(externalSignal?.reason);
    };

    if (externalSignal) {
        if (externalSignal.aborted) {
            controller.abort(externalSignal.reason);
        } else {
            externalSignal.addEventListener("abort", onExternalAbort, { once: true });
        }
    }

    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeoutMs);

    let response: Response;
    try {
        response = await fetch(input, { ...init, signal: controller.signal });
    } catch (err) {
        if (externalSignal?.aborted) {
            throw err;
        }
        if (timedOut) {
            throw new ApiError(
                "The request timed out. Please check your connection and try again.",
                0,
            );
        }
        throw new ApiError(
            "Unable to reach the server. Please check your connection and try again.",
            0,
        );
    } finally {
        clearTimeout(timer);
        externalSignal?.removeEventListener("abort", onExternalAbort);
    }

    if (!response.ok) {
        throw await parseError(response, fallbackError);
    }

    return response;
}

/** Performs a fetch request and parses the JSON response body. */
export async function requestJson<T>(
    input: RequestInfo | URL,
    init: RequestInit | undefined,
    fallbackError: string,
): Promise<T> {
    const response = await apiFetch(input, init, fallbackError);
    return response.json() as Promise<T>;
}
