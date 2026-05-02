"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { DifficultyLevel, InterviewConfig, InterviewRole } from "@/lib/types";

const roles: InterviewRole[] = ["frontend", "backend", "fullstack", "devops"];
const levels: DifficultyLevel[] = ["junior", "mid", "senior"];

export function SetupForm() {
  const router = useRouter();
  const [config, setConfig] = useState<InterviewConfig>({
    role: "frontend",
    level: "junior",
    topic: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error("Failed to generate questions");
      }

      const data = await response.json();
      
      if (!data.questions || !Array.isArray(data.questions)) {
        throw new Error("Invalid response from AI generator");
      }

      const { questions } = data;
      localStorage.setItem(
        "interviewSession",
        JSON.stringify({
          config,
          questions,
          answers: {},
          evaluations: [],
        })
      );
      router.push("/interview");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      ) : null}
      <label className="block text-sm font-medium text-slate-200">Role</label>
      <select
        value={config.role}
        onChange={(event) =>
          setConfig((prev) => ({ ...prev, role: event.target.value as InterviewRole }))
        }
        className="input-modern"
      >
        {roles.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>

      <label className="block text-sm font-medium text-slate-200">Difficulty</label>
      <select
        value={config.level}
        onChange={(event) =>
          setConfig((prev) => ({ ...prev, level: event.target.value as DifficultyLevel }))
        }
        className="input-modern"
      >
        {levels.map((level) => (
          <option key={level} value={level}>
            {level}
          </option>
        ))}
      </select>

      <label className="block text-sm font-medium text-slate-200">Topic</label>
      <input
        type="text"
        value={config.topic}
        onChange={(event) => setConfig((prev) => ({ ...prev, topic: event.target.value }))}
        placeholder="e.g. React hooks, system design"
        className="input-modern"
      />

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        className="btn-primary w-full"
      >
        {loading ? "Generating questions..." : "Start Interview"}
      </button>
    </div>
  );
}
