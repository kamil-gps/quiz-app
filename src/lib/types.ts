export interface User {
  name: string;
  age: number;
  createdAt: string;
}

export type DifficultyLevel = "easy" | "medium" | "hard";
export type QuestionType = "multiple_choice" | "text_input";
export type QuizMode = "quiz" | "flashcards";

export interface QuizQuestion {
  id: string;
  emoji: string;
  category: string;
  questionText: string;
  sentence?: string; // sentence with ___ blank (like the reference quiz)
  type: QuestionType;
  options?: string[];
  correctAnswer: string;
  correctIndex?: number; // for multiple_choice
  acceptableAnswers?: string[]; // for text_input (synonyms, no-diacritics)
  explanation: string;
  encouragement: string; // positive feedback when correct
  imagePrompt?: string;
  imageUrl?: string; // base64 data URL (loaded async)
}

export interface Quiz {
  id: string;
  topic: string;
  difficulty: DifficultyLevel;
  mode: QuizMode;
  questions: QuizQuestion[];
  createdAt: string;
  userName: string;
  userAge: number;
  withImages: boolean;
}

export interface QuizAnswer {
  questionId: string;
  selectedAnswer: string;
  selectedIndex?: number;
  isCorrect: boolean;
  attempts: number;
  timeSpent: number; // seconds
}

export interface QuizResult {
  quizId: string;
  answers: QuizAnswer[];
  score: number;
  totalQuestions: number;
  percentage: number;
  totalTime: number;
  completedAt: string;
}

export interface QuizHistoryEntry {
  quizId: string;
  topic: string;
  mode: QuizMode;
  score?: number;
  totalQuestions: number;
  percentage?: number;
  completedAt: string;
}

export interface GenerationProgress {
  status: "generating" | "done" | "error";
  message: string;
  progress: number; // 0-100
}

export interface CategoryBadge {
  bg: string;
  color: string;
  borderColor: string;
}
