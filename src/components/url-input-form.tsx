"use client";

import { useState, type FormEvent } from "react";
import { validateUrl } from "@/lib/url";

interface UrlInputFormProps {
  onSubmit: (url: string) => void;
  isPending?: boolean;
}

export function UrlInputForm({ onSubmit, isPending = false }: UrlInputFormProps) {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateUrl(url);

    if (!result.ok) {
      setValidationError(result.error);
      return;
    }

    setValidationError(null);
    onSubmit(result.url);
  }

  return (
    <div className="w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2.5 rounded-2xl border border-white/30 bg-white/8 p-2 shadow-lg backdrop-blur-xs transition-all focus-within:border-white/55 focus-within:bg-white/12 focus-within:shadow-xl sm:flex-row sm:items-center"
      >
        <label htmlFor="sitesense-url-input" className="sr-only">
          Website URL
        </label>
        <div className="flex flex-1 items-center gap-2.5 px-3">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0 text-white/80"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <path
              d="M3.6 9H20.4M3.6 15H20.4M12 3C14.5 5.5 15.75 8.6 15.75 12C15.75 15.4 14.5 18.5 12 21C9.5 18.5 8.25 15.4 8.25 12C8.25 8.6 9.5 5.5 12 3Z"
              stroke="currentColor"
              strokeWidth="1.75"
            />
          </svg>
          <input
            id="sitesense-url-input"
            type="url"
            inputMode="url"
            autoComplete="url"
            maxLength={2048}
            value={url}
            disabled={isPending}
            onChange={(event) => {
              setUrl(event.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="https://example.com"
            className="h-10 w-full bg-transparent font-sans text-base font-normal text-white placeholder:font-normal placeholder:text-white/65 disabled:cursor-not-allowed disabled:opacity-50 outline-none sm:text-lg"
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="h-10 shrink-0 cursor-pointer rounded-xl bg-white/90 px-5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-white active:bg-white/80 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Analyzing..." : "Analyze"}
        </button>
      </form>

      {validationError && (
        <p
          role="alert"
          className="mt-3 inline-block rounded-lg bg-red-950/60 px-3 py-1.5 text-center text-sm text-red-200 backdrop-blur-sm"
        >
          {validationError}
        </p>
      )}


    </div>
  );
}
