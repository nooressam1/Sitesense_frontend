import type { AuditPage, AuditScores } from "@/lib/api/audit";
import {
  clampScore,
  extractVitals,
  getScoreBreakdown,
  type VitalRating,
} from "@/lib/audit-metrics";

const RATING_STYLE: Record<
  VitalRating,
  { label: string; dotClass: string }
> = {
  good: { label: "GOOD", dotClass: "bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]" },
  moderate: { label: "NEEDS WORK", dotClass: "bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]" },
  poor: { label: "SLOW", dotClass: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.9)]" },
};

export function AuditScoresGrid({
  scores,
  pages,
}: {
  scores: AuditScores;
  pages?: AuditPage[];
}) {
  const breakdown = getScoreBreakdown(scores);
  const vitals = extractVitals(pages);
  const overall = clampScore(scores.overallScore);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overall / 100) * circumference;

  return (
    <div className="mt-5 space-y-4">
      <div className="grid grid-cols-1 items-center gap-6 rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm md:grid-cols-[0.9fr_1.4fr]">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg
              viewBox="0 0 132 132"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                strokeWidth="6"
                className="stroke-white/20"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="stroke-white/90 transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-light tracking-tight text-white tabular-nums">
                {overall}
              </span>
              <span className="mt-0.5 text-xs font-normal text-white/75">
                Overall
              </span>
              <span className="text-[11px] font-normal text-white/60">
                Score
              </span>
            </div>
          </div>
        </div>

        <div className="divide-y divide-white/15">
          {breakdown.map((item) => (
            <div key={item.label} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-white/90">
                <span className="font-medium">
                  {item.label} <span className="text-white/50">·</span>{" "}
                  <span className="tabular-nums text-white">{item.value}</span>
                </span>
              </div>
                <div
                  role="progressbar"
                  aria-label={item.label}
                  aria-valuenow={item.value}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full rounded-full bg-white/90 transition-all duration-500"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
          ))}
            </div>
      </div>

        {vitals.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {vitals.map((v) => {
              const rating = RATING_STYLE[v.rating];
              return (
                <div
                  key={v.label}
                  className="rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-white/75">
                      {v.label}
                    </p>
                  </div>
                  <p className="mt-2 text-2xl font-light tabular-nums text-white">
                    {v.display}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${rating.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-medium uppercase tracking-wider text-white/80">
                      {rating.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      );
}
