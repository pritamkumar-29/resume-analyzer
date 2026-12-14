"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<unknown>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!file) {
      setError("Please choose a PDF resume first.");
      return;
    }

    setError("");
    setAnalysis(null);
    setStatus("Reading your resume...");

    const formData = new FormData();
    formData.append("resume", file);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setStatus("");
      return;
    }

    setStatus("Analyzing with AI...");
    const aRes = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: data.text, jobDescription }),
    });
    const aData = await aRes.json();

    if (!aRes.ok) setError(aData.error);
    else setAnalysis(aData.analysis);
    setStatus("");
  }

  return (
    <main className="mx-auto max-w-2xl p-10">
      <h1 className="text-3xl font-bold">Resume Analyzer</h1>
      <p className="mt-2 text-gray-600">
        Upload your resume and get instant feedback.
      </p>

      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="mt-6 block"
      />

      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Optional: paste a job description to see how well your resume matches it"
        rows={6}
        className="mt-4 w-full rounded border p-3 text-sm"
      />

      <button
        onClick={handleAnalyze}
        disabled={!!status}
        className="mt-4 rounded bg-black px-5 py-2 text-white disabled:opacity-50"
      >
        {status || "Analyze"}
      </button>

      {error && <p className="mt-4 text-red-600">{error}</p>}
      {analysis !== null && (
        <pre className="mt-6 whitespace-pre-wrap rounded border p-4 text-sm">
          {JSON.stringify(analysis, null, 2)}
        </pre>
      )}
    </main>
  );
}
