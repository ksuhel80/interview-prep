import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

import type { InterviewConfig, Question } from "@/lib/types";
import { buildEvaluatePrompt } from "@/utils/prompts";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

interface EvaluateBody {
  question: Question;
  answer: string;
  config: InterviewConfig;
}

export async function POST(req: NextRequest) {
  try {
    const { question, answer, config } = (await req.json()) as EvaluateBody;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: buildEvaluatePrompt(question, answer, config),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const parsed = JSON.parse(text);

    return NextResponse.json({
      ...parsed,
      questionId: question.id,
      correctAnswer: parsed.correctAnswer ?? "",
    });
  } catch {
    return NextResponse.json({ error: "Failed to evaluate answer" }, { status: 500 });
  }
}
