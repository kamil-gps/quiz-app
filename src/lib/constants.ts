import { DifficultyLevel } from "./types";

export const AGE_DIFFICULTY_MAP: Record<number, DifficultyLevel> = {
  5: "easy", 6: "easy", 7: "easy",
  8: "medium", 9: "medium", 10: "medium",
  11: "hard", 12: "hard", 13: "hard", 14: "hard",
};

export const DIFFICULTY_CONFIG = {
  easy: {
    questionCount: 5,
    mcRatio: 0.8, // 80% multiple choice
    label: "Łatwy",
    emoji: "🌟",
    style: "Prosty język, z emoji, jak do 6-latka. Krótkie zdania.",
  },
  medium: {
    questionCount: 8,
    mcRatio: 0.6,
    label: "Średni",
    emoji: "🚀",
    style: "Proste terminy naukowe, ciekawostki. Zdania do 2 linijek.",
  },
  hard: {
    questionCount: 10,
    mcRatio: 0.3,
    label: "Trudny",
    emoji: "🧠",
    style: "Zaawansowane, szczegółowe wyjaśnienia. Możesz użyć terminów naukowych.",
  },
} as const;

export const CATEGORY_COLORS: Record<string, { bg: string; color: string; borderColor: string }> = {
  default: { bg: "#E0F2FE", color: "#0369A1", borderColor: "#7DD3FC" },
};

// Generate a color palette for categories dynamically
const PALETTE = [
  { bg: "#E0F2FE", color: "#0369A1", borderColor: "#7DD3FC" }, // blue
  { bg: "#FEF3C7", color: "#92400E", borderColor: "#FCD34D" }, // amber
  { bg: "#F0FDF4", color: "#166534", borderColor: "#86EFAC" }, // green
  { bg: "#FDF4FF", color: "#86198F", borderColor: "#E879F9" }, // purple
  { bg: "#FFF1F2", color: "#9F1239", borderColor: "#FDA4AF" }, // rose
  { bg: "#ECFDF5", color: "#065F46", borderColor: "#6EE7B7" }, // emerald
  { bg: "#EFF6FF", color: "#1E40AF", borderColor: "#93C5FD" }, // blue deep
  { bg: "#FEF9C3", color: "#854D0E", borderColor: "#FDE047" }, // yellow
];

export function getCategoryColor(category: string, index: number) {
  return PALETTE[index % PALETTE.length];
}

export const RESULT_MESSAGES = [
  { min: 100, emoji: "🏆", message: "PERFEKCYJNIE! Jesteś mistrzem!" },
  { min: 80, emoji: "🌟", message: "Świetny wynik! Prawie wszystko dobrze!" },
  { min: 60, emoji: "👍", message: "Dobra robota! Jeszcze trochę ćwiczeń!" },
  { min: 40, emoji: "💪", message: "Nie poddawaj się! Będzie lepiej!" },
  { min: 0, emoji: "📚", message: "Warto powtórzyć materiał! Dasz radę!" },
];

export function getResultMessage(percentage: number) {
  return RESULT_MESSAGES.find((r) => percentage >= r.min) || RESULT_MESSAGES[RESULT_MESSAGES.length - 1];
}

export const AGE_OPTIONS = [
  { value: 5, label: "5 lat", emoji: "🌈" },
  { value: 6, label: "6 lat", emoji: "🌈" },
  { value: 7, label: "7 lat", emoji: "🌈" },
  { value: 8, label: "8 lat", emoji: "🚀" },
  { value: 9, label: "9 lat", emoji: "🚀" },
  { value: 10, label: "10 lat", emoji: "🚀" },
  { value: 11, label: "11 lat", emoji: "🧠" },
  { value: 12, label: "12 lat", emoji: "🧠" },
  { value: 13, label: "13 lat", emoji: "🧠" },
  { value: 14, label: "14 lat", emoji: "🧠" },
];
