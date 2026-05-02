"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import type { AnswerEvaluation, InterviewSession } from "@/lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);

  useEffect(() => {
    const rawSession = localStorage.getItem("interviewSession");
    if (!rawSession) {
      router.push("/");
      return;
    }

    const parsed = JSON.parse(rawSession) as InterviewSession;
    setSession(parsed);
  }, [router]);

  if (!session) {
    return (
      <main className="page-bg min-h-screen">
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-6">
          <p className="text-slate-300">Loading results...</p>
        </div>
      </main>
    );
  }

  const totalScore = session.evaluations.reduce((sum, item) => sum + item.score, 0);
  const maxPossibleScore = session.evaluations.length * 10;
  const overallScore =
    session.evaluations.length > 0
      ? Number(((totalScore / maxPossibleScore) * 10).toFixed(1))
      : 0;

  const handleStartNewInterview = () => {
    localStorage.removeItem("interviewSession");
    router.push("/");
  };

  return (
    <main className="page-bg min-h-screen">
      <div className="relative mx-auto w-full max-w-4xl px-6 py-10">
        <div className="pointer-events-none absolute -top-20 left-0 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <section className="glass-card relative mb-8 p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-200/90">Summary</p>
          <h1 className="gradient-text mt-2 text-3xl font-semibold tracking-tight">Interview Complete</h1>
          <div className="mt-4 flex items-baseline gap-2">
            <p className="text-5xl font-bold text-cyan-300">{overallScore}</p>
            <p className="text-xl text-slate-400">/ 10</p>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Based on {session.evaluations.length} questions
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
              {session.config.role}
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
              {session.config.level}
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1">
              {session.config.topic}
            </span>
          </div>
        </section>

        <section className="relative space-y-4">
          {session.evaluations.map((evaluation: AnswerEvaluation) => {
            const question = session.questions.find((item) => item.id === evaluation.questionId);
            return (
              <article
                key={evaluation.questionId}
                className="glass-card p-6"
              >
                <h2 className="text-lg font-medium leading-relaxed">
                  {question?.text ?? "Question not found"}
                </h2>
                <div className="mt-3 rounded-lg bg-white/5 p-3 border border-white/10">
                  <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">Your Answer</p>
                  <p className="text-sm">{session.answers[evaluation.questionId] || "No answer provided"}</p>
                </div>
                <p className="mt-4 text-sm text-slate-300 font-semibold">Score: {evaluation.score} / 10</p>

                <div className="mt-4 space-y-3">
                  <div>
                    <p className="mb-1 text-sm text-slate-300">Clarity</p>
                    <div className="w-full rounded bg-slate-800">
                      <div
                        className="h-2 rounded bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-500"
                        style={{ width: `${Math.max(0, Math.min(100, evaluation.clarity * 10))}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-slate-300">Relevance</p>
                    <div className="w-full rounded bg-slate-800">
                      <div
                        className="h-2 rounded bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-500"
                        style={{
                          width: `${Math.max(0, Math.min(100, evaluation.relevance * 10))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-slate-300">Depth</p>
                    <div className="w-full rounded bg-slate-800">
                      <div
                        className="h-2 rounded bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-500"
                        style={{ width: `${Math.max(0, Math.min(100, evaluation.depth * 10))}%` }}
                      />
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-gray-200">{evaluation.feedback}</p>

                <div className="mt-4 rounded-lg border border-yellow-700/70 bg-yellow-900/30 p-3">
                  <p className="text-sm text-yellow-100">{evaluation.improvement}</p>
                </div>

                <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
                  <p className="mb-2 text-xs uppercase tracking-[0.15em] text-emerald-300">
                    Ideal Answer
                  </p>
                  <p className="text-sm leading-relaxed text-emerald-100">
                    {evaluation.correctAnswer || "No model answer available for this question yet."}
                  </p>
                </div>
              </article>
            );
          })}
        </section>

        <div className="relative mt-8">
          <button
            type="button"
            onClick={handleStartNewInterview}
            className="btn-primary"
          >
            Start New Interview
          </button>
        </div>
      </div>
    </main>
  );
}
