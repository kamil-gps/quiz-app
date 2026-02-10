"use client";

import { useState, useCallback } from "react";
import { Quiz, QuizMode, GenerationProgress } from "@/lib/types";
import { saveQuiz } from "@/lib/storage";

export function useQuizGeneration() {
  const [progress, setProgress] = useState<GenerationProgress>({
    status: "generating",
    message: "",
    progress: 0,
  });
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const generate = useCallback(
    async (topic: string, userName: string, userAge: number, mode: QuizMode, withImages: boolean, questionCount: number = 10) => {
      setProgress({ status: "generating", message: "Przygotowuję pytania...", progress: 10 });
      setQuiz(null);

      try {
        const res = await fetch("/api/quiz/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, userName, userAge, mode, withImages, questionCount }),
        });

        if (!res.ok) {
          const error = await res.text();
          throw new Error(error || "Błąd generowania quizu");
        }

        if (!res.body) throw new Error("Brak odpowiedzi");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let generatedQuiz: Quiz | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.progress) {
                  setProgress({
                    status: "generating",
                    message: parsed.message || "Generuję...",
                    progress: parsed.progress,
                  });
                }
                if (parsed.quiz) {
                  generatedQuiz = parsed.quiz;
                }
              } catch {
                // skip malformed JSON
              }
            }
          }
        }

        if (generatedQuiz) {
          saveQuiz(generatedQuiz);
          setQuiz(generatedQuiz);
          setProgress({ status: "done", message: "Gotowe!", progress: 100 });
          return generatedQuiz;
        } else {
          throw new Error("Nie udało się wygenerować quizu");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Nieznany błąd";
        setProgress({ status: "error", message, progress: 0 });
        return null;
      }
    },
    []
  );

  return { progress, quiz, generate };
}
