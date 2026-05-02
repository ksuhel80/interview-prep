import type { InterviewConfig, Question } from "@/lib/types";

export function buildGeneratePrompt(config: InterviewConfig): string {
  return [
    "You are an interview question generator.",
    `Create exactly 15 interview questions for a ${config.level} ${config.role} candidate focused on ${config.topic}.`,
    "The questions must be split into two types:",
    "1. 10 Multiple Choice Questions (MCQs): practical and technical.",
    "2. 5 Short Answer Questions: requiring a brief technical explanation (no options).",
    "",
    "Return ONLY a valid JSON object with this exact shape:",
    '{',
    '  "questions": [',
    '    {',
    '      "id": "q1",',
    '      "type": "mcq",',
    '      "text": "...",',
    '      "options": ["A) ...", "B) ...", "C) ...", "D) ..."]',
    '    },',
    '    ... up to q10 (all MCQs),',
    '    {',
    '      "id": "q11",',
    '      "type": "short",',
    '      "text": "..."',
    '    },',
    '    ... up to q15 (all Short Answer)',
    '  ]',
    '}',
    "",
    "Constraints:",
    "- Each MCQ must have exactly 4 options (A, B, C, D).",
    "- Short Answer questions MUST NOT have options.",
    "- Each question must be relevant to the role, level, and topic.",
    "- Do not include markdown, code fences, or any extra text.",
  ].join("\n");
}

export function buildEvaluatePrompt(
  question: Question,
  answer: string,
  config: InterviewConfig
): string {
  const isMCQ = question.type === "mcq";
  return [
    "You are an interview answer evaluator.",
    `Evaluate the candidate answer for a ${config.level} ${config.role} interview on ${config.topic}.`,
    `Question Type: ${question.type.toUpperCase()}`,
    `Question: ${question.text}`,
    isMCQ ? `Options: ${question.options?.join(", ")}` : "",
    `Candidate Answer: ${answer}`,
    "",
    "SCORING RULES:",
    "Return ONLY a valid JSON object with these exact keys: {\"score\":0,\"clarity\":0,\"relevance\":0,\"depth\":0,\"feedback\":\"\",\"improvement\":\"\",\"correctAnswer\":\"\"}.",
    "",
    "1. ALL numeric scores (score, clarity, relevance, depth) MUST be between 0 and 10.",
    "2. For MCQ:",
    "   - If the candidate's answer matches the correct option EXACTLY (e.g., if 'A) ...' is correct and they chose it), give score=10.",
    "   - If they chose the wrong option, give score=0.",
    "   - For correct MCQ, also set clarity, relevance, and depth to 10. For wrong, set them to 0.",
    "3. For SHORT ANSWER:",
    "   - Score based on technical accuracy, completeness, and clarity (0 to 10).",
    "4. feedback: A brief explanation of why the answer is correct or incorrect.",
    "5. improvement: How the candidate can improve their understanding or answer.",
    "6. correctAnswer: Provide the definitive correct answer (the full option for MCQ, or a model answer for Short Answer).",
    "",
    "Do not include markdown, code fences, or any extra text.",
  ].join("\n");
}
