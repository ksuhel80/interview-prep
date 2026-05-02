import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

import type { InterviewConfig } from "@/lib/types";
import { buildGeneratePrompt } from "@/utils/prompts";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const config = (await req.json()) as InterviewConfig;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: buildGeneratePrompt(config),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const parsed = JSON.parse(text);

    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: "Failed to generate questions" }, { status: 500 });
  }
}
