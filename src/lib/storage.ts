import { User, Quiz, QuizResult, QuizHistoryEntry } from "./types";

const KEYS = {
  user: "quiz_app_user",
  quizzes: "quiz_app_quizzes",
  results: "quiz_app_results",
  history: "quiz_app_history",
} as const;

function getItem<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function setItem(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn("localStorage full or unavailable");
  }
}

// User
export function getUser(): User | null {
  return getItem<User>(KEYS.user);
}

export function saveUser(user: User): void {
  setItem(KEYS.user, user);
}

export function clearUser(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEYS.user);
}

// Quizzes
export function getQuiz(quizId: string): Quiz | null {
  const quizzes = getItem<Record<string, Quiz>>(KEYS.quizzes);
  return quizzes?.[quizId] ?? null;
}

export function saveQuiz(quiz: Quiz): void {
  const quizzes = getItem<Record<string, Quiz>>(KEYS.quizzes) || {};
  quizzes[quiz.id] = quiz;
  setItem(KEYS.quizzes, quizzes);
}

export function updateQuizQuestion(quizId: string, questionId: string, updates: Partial<Quiz["questions"][0]>): void {
  const quizzes = getItem<Record<string, Quiz>>(KEYS.quizzes) || {};
  const quiz = quizzes[quizId];
  if (!quiz) return;
  quiz.questions = quiz.questions.map((q) =>
    q.id === questionId ? { ...q, ...updates } : q
  );
  quizzes[quizId] = quiz;
  setItem(KEYS.quizzes, quizzes);
}

// Results
export function getResult(quizId: string): QuizResult | null {
  const results = getItem<Record<string, QuizResult>>(KEYS.results);
  return results?.[quizId] ?? null;
}

export function saveResult(result: QuizResult): void {
  const results = getItem<Record<string, QuizResult>>(KEYS.results) || {};
  results[result.quizId] = result;
  setItem(KEYS.results, results);
}

// History
export function getHistory(): QuizHistoryEntry[] {
  return getItem<QuizHistoryEntry[]>(KEYS.history) || [];
}

export function addToHistory(entry: QuizHistoryEntry): void {
  const history = getHistory();
  // Remove duplicate if re-taking
  const filtered = history.filter((h) => h.quizId !== entry.quizId);
  filtered.unshift(entry);
  // Keep last 50
  setItem(KEYS.history, filtered.slice(0, 50));
}
