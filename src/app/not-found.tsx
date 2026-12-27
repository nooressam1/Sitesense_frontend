import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className="w-full max-w-md rounded-2xl border border-white/25 bg-zinc-950/50 p-8 text-center text-white shadow-xl backdrop-blur-md">
        <p className="text-xs font-medium uppercase tracking-widest text-white/60">
          404
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-white/75">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-white/90 px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-white"
        >
          Back to SiteSense
        </Link>
      </div>
    </main>
  );
}
