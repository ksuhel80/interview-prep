export type InterviewRole = "frontend" | "backend" | "fullstack" | "devops";

export type DifficultyLevel = "junior" | "mid" | "senior";

export type InterviewConfig = {
  role: InterviewRole;
  level: DifficultyLevel;
  topic: string;
};

export type Question = {
  id: string;
  text: string;
  type: "mcq" | "short";
  options?: string[];
};

export type AnswerEvaluation = {
  questionId: string;
  score: number;
  clarity: number;
  relevance: number;
  depth: number;
  feedback: string;
  improvement: string;
  correctAnswer: string;
};

export type InterviewSession = {
  config: InterviewConfig;
  questions: Question[];
  answers: Record<string, string>;
  evaluations: AnswerEvaluation[];
  overallScore: number;
};
