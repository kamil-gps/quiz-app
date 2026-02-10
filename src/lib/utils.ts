import { nanoid } from "nanoid";

export function generateId(): string {
  return nanoid(12);
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function normalizeAnswer(answer: string): string {
  return answer
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.,!?;:]/g, "");
}

export function checkAnswer(userAnswer: string, correctAnswer: string, acceptableAnswers?: string[]): boolean {
  const normalized = normalizeAnswer(userAnswer);
  if (normalized === normalizeAnswer(correctAnswer)) return true;
  if (acceptableAnswers) {
    return acceptableAnswers.some((a) => normalizeAnswer(a) === normalized);
  }
  return false;
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
