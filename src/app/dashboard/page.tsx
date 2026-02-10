"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useQuizHistory } from "@/hooks/useQuizHistory";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { QuizMode } from "@/lib/types";

const QUESTION_COUNTS = [
  { value: 5, label: "5", desc: "Szybki" },
  { value: 10, label: "10", desc: "Standardowy" },
  { value: 20, label: "20", desc: "Rozbudowany" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useUser();
  const { history } = useQuizHistory();
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [withImages, setWithImages] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [user, loading, router]);

  const handleContinue = (mode: QuizMode) => {
    if (!topic.trim()) return;
    const params = new URLSearchParams({
      topic: topic.trim(),
      mode,
      questionCount: questionCount.toString(),
      withImages: (mode === "flashcards" ? withImages : false).toString(),
    });
    router.push(`/refine?${params.toString()}`);
  };

  if (loading || !user) return null;

  return (
    <div className="min-h-screen p-4 pb-20">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 animate-fade-in">
          <div>
            <div className="text-2xl font-extrabold text-foreground">
              Cześć, {user.name}! 👋
            </div>
            <div className="text-muted text-sm">Czego się dziś nauczymy?</div>
          </div>
          <button
            onClick={logout}
            className="text-xs text-muted hover:text-error transition-colors cursor-pointer"
          >
            Zmień profil
          </button>
        </div>

        {/* Topic input */}
        <Card className="mb-5">
          <Input
            label="Temat"
            placeholder="np. dinozaury, kosmos, angielski..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={100}
            autoFocus
          />
        </Card>

        {/* Question count selector */}
        <Card className="mb-5">
          <label className="block text-sm font-bold text-muted mb-3 uppercase tracking-wider">
            Ilość pytań
          </label>
          <div className="grid grid-cols-3 gap-2">
            {QUESTION_COUNTS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setQuestionCount(opt.value)}
                className={`py-3 px-2 rounded-xl text-center font-bold transition-all cursor-pointer border-2 ${
                  questionCount === opt.value
                    ? "bg-primary text-white border-primary shadow-md scale-105"
                    : "bg-surface text-foreground border-border hover:border-primary/50"
                }`}
              >
                <div className="text-xl font-extrabold">{opt.label}</div>
                <div className="text-[10px] opacity-70">{opt.desc}</div>
              </button>
            ))}
          </div>
        </Card>

        {/* Mode selection */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div>
            <button
              onClick={() => handleContinue("flashcards")}
              disabled={!topic.trim()}
              className={`w-full p-6 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                !topic.trim()
                  ? "opacity-40 cursor-not-allowed border-border bg-card"
                  : "border-border bg-card hover:border-secondary hover:shadow-md"
              }`}
            >
              <div className="text-4xl mb-3">📖</div>
              <div className="font-extrabold text-lg text-foreground mb-1">Fiszki</div>
              <div className="text-xs text-muted">Przeglądaj i ucz się w swoim tempie</div>
            </button>

            {/* Images checkbox — only for flashcards */}
            <label className="flex items-center gap-2.5 mt-2.5 px-2 cursor-pointer select-none group">
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 ${
                withImages ? "bg-secondary border-secondary" : "border-border group-hover:border-secondary/50"
              }`}>
                {withImages && <span className="text-white text-xs font-bold">✓</span>}
              </div>
              <input
                type="checkbox"
                checked={withImages}
                onChange={(e) => setWithImages(e.target.checked)}
                className="sr-only"
              />
              <span className="text-xs text-muted leading-tight">
                🎨 Generuj obrazki <span className="text-[10px] opacity-70">(wolniej)</span>
              </span>
            </label>
          </div>

          <button
            onClick={() => handleContinue("quiz")}
            disabled={!topic.trim()}
            className={`p-6 rounded-2xl border-2 text-left transition-all cursor-pointer self-start ${
              !topic.trim()
                ? "opacity-40 cursor-not-allowed border-border bg-card"
                : "border-border bg-card hover:border-primary hover:shadow-md"
            }`}
          >
            <div className="text-4xl mb-3">🧠</div>
            <div className="font-extrabold text-lg text-foreground mb-1">Quiz</div>
            <div className="text-xs text-muted">Sprawdź swoją wiedzę interaktywnie</div>
          </button>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="animate-fade-in">
            <h2 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">
              Ostatnie quizy
            </h2>
            <div className="space-y-2">
              {history.slice(0, 10).map((entry) => (
                <button
                  key={entry.quizId}
                  onClick={() => {
                    if (entry.mode === "flashcards") {
                      router.push(`/flashcards/${entry.quizId}`);
                    } else {
                      router.push(`/quiz/${entry.quizId}`);
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-card rounded-xl border border-border hover:border-primary/30 transition-all text-left cursor-pointer"
                >
                  <span className="text-2xl">{entry.mode === "quiz" ? "🧠" : "📖"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-foreground truncate">
                      {entry.topic}
                    </div>
                    <div className="text-xs text-muted">
                      {new Date(entry.completedAt).toLocaleDateString("pl-PL")}
                      {entry.percentage !== undefined && (
                        <span className="ml-2 font-bold text-primary">{entry.percentage}%</span>
                      )}
                    </div>
                  </div>
                  <div className="text-muted text-sm">→</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
