"use client";

import { useState } from "react";
import Results from "./components/Results";
import ThemeToggle from "./components/ThemeToggle";
import type { Analysis } from "./types";

const MAX_FILE_MB = 4;

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function handleFile(f: File | null | undefined) {
    if (!f) return;
    if (f.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      return;
    }
    if (f.size > MAX_FILE_MB * 1024 * 1024) {
      setError(
        `File is too large. Please upload a PDF under ${MAX_FILE_MB} MB.`,
      );
      return;
    }
    setError("");
    setFile(f);
  }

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

  const busy = !!status;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Nav */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              R
            </div>
            <span className="text-lg font-semibold tracking-tight">
              ResumeIQ
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              AI-powered
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-20">
        {/* Hero */}
        <section className="pt-14 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Make your resume{" "}
            <span className="bg-[linear-gradient(90deg,#4f46e5,#7c3aed)] bg-clip-text text-transparent">
              stand out
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600 dark:text-slate-400">
            Upload your resume, paste a job description, and get an instant
            score, keyword gaps, and sharper bullet points.
          </p>
        </section>

        {/* Upload card */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragging
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
                : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
            }`}
          >
            <svg
              className="h-10 w-10 text-indigo-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16V4m0 0L8 8m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
              />
            </svg>
            {file ? (
              <>
                <p className="mt-3 font-medium text-slate-900 dark:text-slate-100">
                  {file.name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {(file.size / 1024).toFixed(0)} KB · click to replace
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 font-medium text-slate-900 dark:text-slate-100">
                  Drop your resume here, or click to browse
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  PDF only, up to {MAX_FILE_MB} MB
                </p>
              </>
            )}
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
            />
          </label>

          <div className="mt-6">
            <div className="flex items-baseline justify-between">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Job description{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <span className="text-xs text-slate-400">
                {jobDescription.length} chars
              </span>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste a job posting to see how well your resume matches it"
              rows={6}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-900"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={busy}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {busy ? status : "Analyze my resume"}
          </button>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          <p className="mt-4 text-center text-xs text-slate-400">
            Your resume is processed to generate feedback and is not stored by
            this app.
          </p>
        </section>

        {/* Feature row (hidden once results show) */}
        {!analysis && (
          <section className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "Instant score",
                text: "See how your resume stacks up in seconds.",
              },
              {
                title: "Job matching",
                text: "Spot the keywords a posting wants that you are missing.",
              },
              {
                title: "Smarter bullets",
                text: "Get before and after rewrites for weak points.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {f.text}
                </p>
              </div>
            ))}
          </section>
        )}

        {analysis && <Results analysis={analysis} />}
      </main>
    </div>
  );
}
