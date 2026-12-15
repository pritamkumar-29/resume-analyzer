import type { Analysis } from "../types";

function ScoreCard({ label, score }: { label: string; score: number }) {
  const color =
    score >= 75
      ? "text-green-600"
      : score >= 50
        ? "text-yellow-600"
        : "text-red-600";
  return (
    <div className="rounded-lg border p-5 text-center">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-1 text-5xl font-bold ${color}`}>{score}</p>
      <p className="text-xs text-gray-400">out of 100</p>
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
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function List({ items, icon }: { items: string[]; icon: string }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm">
          <span className="font-bold">{icon}</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Chips({ items, tone }: { items: string[]; tone: "good" | "bad" }) {
  const style =
    tone === "good" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span
          key={i}
          className={`rounded-full px-3 py-1 text-xs font-medium ${style}`}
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
        <p className="mt-6 text-gray-700">{analysis.summary}</p>
      )}

      {job && (
        <Section title="Job match">
          <p className="mb-2 text-sm font-medium">Keywords you have</p>
          <Chips items={job.matchedKeywords ?? []} tone="good" />
          <p className="mb-2 mt-4 text-sm font-medium">
            Keywords you are missing
          </p>
          <Chips items={job.missingKeywords ?? []} tone="bad" />
          <div className="mt-4">
            <List items={job.tailoringTips ?? []} icon="→" />
          </div>
        </Section>
      )}

      {strengths.length > 0 && (
        <Section title="Strengths">
          <List items={strengths} icon="✓" />
        </Section>
      )}

      {weaknesses.length > 0 && (
        <Section title="Areas to improve">
          <List items={weaknesses} icon="!" />
        </Section>
      )}

      {rewrites.length > 0 && (
        <Section title="Suggested bullet rewrites">
          <div className="space-y-3">
            {rewrites.map((r, i) => (
              <div key={i} className="rounded-lg border p-4 text-sm">
                <p className="text-red-700">
                  <span className="font-semibold">Before: </span>
                  {r.original}
                </p>
                <p className="mt-2 text-green-700">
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
          <List items={missingSections} icon="+" />
        </Section>
      )}

      {atsTips.length > 0 && (
        <Section title="ATS tips">
          <List items={atsTips} icon="→" />
        </Section>
      )}
    </div>
  );
}
