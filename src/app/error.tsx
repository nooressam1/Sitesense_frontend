"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className="w-full max-w-md rounded-2xl border border-white/25 bg-zinc-950/50 p-8 text-center text-white shadow-xl backdrop-blur-md">
        <h1 className="text-2xl font-medium tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-white/75">
          An unexpected error occurred while loading this page. Please try
          again.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 cursor-pointer rounded-xl bg-white/90 px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
