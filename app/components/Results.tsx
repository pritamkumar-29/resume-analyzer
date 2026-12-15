import type { Analysis } from "../types";

function ScoreRing({ score }: { score: number }) {
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;
  const color =
    clamped >= 75 ? "#16a34a" : clamped >= 50 ? "#d97706" : "#dc2626";

  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="9"
          className="stroke-slate-200 dark:stroke-slate-700"
        />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-slate-900 dark:text-slate-100">
        {clamped}
      </div>
    </div>
  );
}

function ScoreCard({ label, score }: { label: string; score: number }) {
  const verdict =
    score >= 75
      ? "Strong"
      : score >= 50
        ? "Decent, room to grow"
        : "Needs work";
  return (
    <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <ScoreRing score={score} />
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
          {verdict}
        </p>
        <p className="text-xs text-slate-400">out of 100</p>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      {children}
    </section>
  );
}

function List({
  items,
  icon,
  tone,
}: {
  items: string[];
  icon: string;
  tone: "good" | "warn" | "info";
}) {
  const badge = {
    good: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
    warn: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    info: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
  }[tone];

  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex gap-3 text-sm text-slate-700 dark:text-slate-300"
        >
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${badge}`}
          >
            {icon}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Chips({ items, tone }: { items: string[]; tone: "good" | "bad" }) {
  const style =
    tone === "good"
      ? "bg-green-50 text-green-700 ring-green-200 dark:bg-green-950/50 dark:text-green-300 dark:ring-green-800"
      : "bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800";
  if (items.length === 0) {
    return <p className="text-sm text-slate-400">None found</p>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span
          key={i}
          className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${style}`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export default function Results({ analysis }: { analysis: Analysis }) {
  const strengths = analysis.strengths ?? [];
  const weaknesses = analysis.weaknesses ?? [];
  const rewrites = analysis.bulletRewrites ?? [];
  const missingSections = analysis.missingSections ?? [];
  const atsTips = analysis.atsTips ?? [];
  const job = analysis.jobMatch;

  return (
    <div className="mt-10">
      <div className={`grid gap-4 ${job ? "sm:grid-cols-2" : ""}`}>
        <ScoreCard label="Resume score" score={analysis.overallScore ?? 0} />
        {job && <ScoreCard label="Job match" score={job.matchScore ?? 0} />}
      </div>

      {analysis.summary && (
        <p className="mt-6 rounded-2xl bg-indigo-50 p-5 text-sm leading-relaxed text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-100">
          {analysis.summary}
        </p>
      )}

      {job && (
        <Section title="Job match breakdown">
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            Keywords you have
          </p>
          <Chips items={job.matchedKeywords ?? []} tone="good" />
          <p className="mb-2 mt-5 text-sm font-medium text-slate-700 dark:text-slate-300">
            Keywords you are missing
          </p>
          <Chips items={job.missingKeywords ?? []} tone="bad" />
          {(job.tailoringTips ?? []).length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                How to tailor your resume
              </p>
              <List items={job.tailoringTips ?? []} icon="→" tone="info" />
            </div>
          )}
        </Section>
      )}

      {strengths.length > 0 && (
        <Section title="Strengths">
          <List items={strengths} icon="✓" tone="good" />
        </Section>
      )}

      {weaknesses.length > 0 && (
        <Section title="Areas to improve">
          <List items={weaknesses} icon="!" tone="warn" />
        </Section>
      )}

      {rewrites.length > 0 && (
        <Section title="Suggested bullet rewrites">
          <div className="space-y-4">
            {rewrites.map((r, i) => (
              <div key={i} className="space-y-2 text-sm">
                <p className="rounded-lg border-l-4 border-red-300 bg-red-50 p-3 text-red-900 dark:border-red-700 dark:bg-red-950/40 dark:text-red-200">
                  <span className="font-semibold">Before: </span>
                  {r.original}
                </p>
                <p className="rounded-lg border-l-4 border-green-400 bg-green-50 p-3 text-green-900 dark:border-green-600 dark:bg-green-950/40 dark:text-green-200">
                  <span className="font-semibold">After: </span>
                  {r.improved}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {missingSections.length > 0 && (
        <Section title="Missing sections">
          <List items={missingSections} icon="+" tone="warn" />
        </Section>
      )}

      {atsTips.length > 0 && (
        <Section title="ATS tips">
          <List items={atsTips} icon="→" tone="info" />
        </Section>
      )}
    </div>
  );
}
