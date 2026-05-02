"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import type { AnswerEvaluation, InterviewSession, Question } from "@/lib/types";

export default function InterviewPage() {
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const rawSession = localStorage.getItem("interviewSession");
    if (!rawSession) {
      router.push("/");
      return;
    }

    const parsed = JSON.parse(rawSession) as InterviewSession;
    setSession(parsed);
  }, [router]);

  const handleSubmit = async () => {
    if (!session || !answer.trim()) {
      return;
    }

    setEvaluating(true);
    setError("");

    try {
      const question: Question = session.questions[currentIndex];
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          answer,
          config: session.config,
        }),
      });
      const evaluation = (await response.json()) as AnswerEvaluation;

      const updatedSession: InterviewSession = {
        ...session,
        answers: {
          ...session.answers,
          [question.id]: answer,
        },
        evaluations: [...session.evaluations, evaluation],
      };

      localStorage.setItem("interviewSession", JSON.stringify(updatedSession));
      setSession(updatedSession);

      if (currentIndex + 1 < session.questions.length) {
        setCurrentIndex((prev) => prev + 1);
        setAnswer("");
      } else {
        router.push("/results");
      }
    } catch {
      setError("Failed to evaluate answer");
    } finally {
      setEvaluating(false);
    }
  };

  if (!session || !session.questions || !Array.isArray(session.questions)) {
    return (
      <main className="page-bg min-h-screen">
        <div className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-6">
          <div className="text-center">
            <p className="mb-4 text-slate-300">Invalid interview session or loading...</p>
            <button 
              onClick={() => router.push("/")}
              className="btn-primary"
            >
              Back to Setup
            </button>
          </div>
        </div>
      </main>
    );
  }

  const total = session.questions.length;
  if (total === 0) {
    return (
      <main className="page-bg min-h-screen">
        <div className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-6">
          <div className="text-center">
            <p className="mb-4 text-slate-300">No questions found in this session.</p>
            <button 
              onClick={() => router.push("/")}
              className="btn-primary"
            >
              Back to Setup
            </button>
          </div>
        </div>
      </main>
    );
  }
  const question = session.questions[currentIndex];
  const progressWidth = total > 0 ? (currentIndex / total) * 100 : 0;
  const isLastQuestion = currentIndex === total - 1;

  return (
    <main className="page-bg min-h-screen">
      <div className="relative mx-auto w-full max-w-3xl px-6 py-10">
        <div className="pointer-events-none absolute -top-20 left-0 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="glass-card relative mb-6 p-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium text-slate-300">
              Question {currentIndex + 1} of {total}
            </p>
            <p className="text-xs text-slate-400">{Math.round(progressWidth)}% complete</p>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-800">
            <div
              className="h-2.5 rounded-full bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-500 transition-all"
              style={{ width: `${progressWidth}%` }}
            />
          </div>
        </div>

        <div className="glass-card relative mb-4 p-6">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-fuchsia-200/90">Current Question</p>
          <p className="text-xl leading-relaxed">{question.text}</p>
        </div>

        <div className="glass-card relative p-6">
          {question.type === "mcq" && question.options ? (
            <div className="mb-6 grid grid-cols-1 gap-3">
              {question.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAnswer(option)}
                  className={`flex w-full items-center rounded-xl border p-4 text-left transition-all ${
                    answer === option
                      ? "border-fuchsia-400 bg-fuchsia-500/10 text-fuchsia-100"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <div
                    className={`mr-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      answer === option
                        ? "border-fuchsia-400 bg-fuchsia-400 text-slate-900"
                        : "border-slate-500"
                    }`}
                  >
                    {answer === option ? (
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : null}
                  </div>
                  <span className="text-sm font-medium">{option}</span>
                </button>
              ))}
            </div>
          ) : (
            <textarea
              rows={6}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Type your answer..."
              className="input-modern"
            />
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={evaluating || !answer.trim()}
            className="btn-primary mt-4 w-full"
          >
            {evaluating ? "Evaluating..." : isLastQuestion ? "Finish Interview" : "Next Question"}
          </button>

          {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}
        </div>
      </div>
    </main>
  );
}
