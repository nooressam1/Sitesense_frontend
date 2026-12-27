
"use client";

import { useEffect, useRef, useState } from "react";
import { emailAudit } from "@/lib/api/audit";
import { validateEmail } from "@/lib/email";

export function EmailReportModal({
    auditId,
    open,
    onClose,
}: {
    auditId: string;
    open: boolean;
    onClose: () => void;
}) {
    const [email, setEmail] = useState("");
    const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const closeButtonRef = useRef<HTMLButtonElement | null>(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!open) return;

        const previouslyFocused =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        (inputRef.current ?? closeButtonRef.current)?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onCloseRef.current();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            if (previouslyFocused?.isConnected) {
                previouslyFocused.focus();
            }
        };
    }, [open]);

    if (!open) return null;

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        const result = validateEmail(email);
        if (!result.ok) {
            setError(result.error);
            return;
        }

        setState("sending");
        setError(null);
        try {
            await emailAudit(auditId, result.email);
            setState("sent");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to send.");
            setState("idle");
        }
    }

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4">
            <div
                role="dialog"
                aria-labelledby="email-report-modal-title"
                className="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/25 bg-zinc-950/60 p-4 text-white shadow-2xl backdrop-blur-md"
            >
                <div className="mb-3 flex items-start justify-between">
                    <h2
                        id="email-report-modal-title"
                        className="text-base font-medium text-white"
                    >
                        Get your audit by email
                    </h2>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="cursor-pointer text-white/65 transition-colors hover:text-white"
                    >
                        ✕
                    </button>
                </div>
                {state === "sent" ? (
                    <p className="text-sm text-emerald-300">
                        Sent! Check your inbox shortly.
                    </p>
                ) : (
                    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
                        <label htmlFor="email-report-input" className="sr-only">
                            Email address
                        </label>
                        <input
                            ref={inputRef}
                            id="email-report-input"
                            type="email"
                            required
                            autoComplete="email"
                            maxLength={254}
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? "email-report-error" : undefined}
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (error) setError(null);
                            }}
                            placeholder="you@example.com"
                            className="rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/55 outline-none focus:border-white/55"
                        />
                        {error && (
                                <p
                                    id="email-report-error"
                                    role="alert"
                                    className="text-sm text-red-300"
                                >
                                    {error}
                                </p>
                        )}
                                <button
                                    type="submit"
                                    disabled={state === "sending"}
                                    className="cursor-pointer rounded-xl bg-white/90 px-3 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
                                >
                                    {state === "sending" ? "Sending..." : "Send me the report"}
                                </button>
                            </form>
                        )}
                    </div>
        </div>
            );
}
