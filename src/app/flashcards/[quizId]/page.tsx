"use client";

import { useEffect, useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { Quiz, QuizQuestion } from "@/lib/types";
import { getQuiz, updateQuizQuestion } from "@/lib/storage";
import { getCategoryColor } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { HomeButton } from "@/components/ui/HomeButton";

type View = "single" | "grid";

export default function FlashcardsPage({ params }: { params: Promise<{ quizId: string }> }) {
  const { quizId } = use(params);
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [view, setView] = useState<View>("single");
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [loadingImages, setLoadingImages] = useState(false);

  useEffect(() => {
    const q = getQuiz(quizId);
    if (q) {
      setQuiz(q);
      // Start async image generation if requested
      if (q.withImages && q.questions.some((qu) => !qu.imageUrl && qu.imagePrompt)) {
        loadImages(q);
      }
    } else {
      router.replace("/dashboard");
    }
  }, [quizId, router]);

  const loadImages = async (q: Quiz) => {
    setLoadingImages(true);
    const toGenerate = q.questions
      .filter((qu) => !qu.imageUrl && qu.imagePrompt)
      .map((qu) => ({ questionId: qu.id, prompt: qu.imagePrompt! }));

    if (toGenerate.length === 0) {
      setLoadingImages(false);
      return;
    }

    try {
      const res = await fetch("/api/quiz/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompts: toGenerate }),
      });
      if (!res.ok) throw new Error("Image generation failed");
      const { images } = await res.json();

      // Update each question with image
      for (const img of images) {
        if (img.imageUrl) {
          updateQuizQuestion(quizId, img.questionId, { imageUrl: img.imageUrl });
        }
      }
      // Reload quiz
      setQuiz(getQuiz(quizId));
    } catch (err) {
      console.error("Image loading error:", err);
    } finally {
      setLoadingImages(false);
    }
  };

  const categories = quiz ? [...new Set(quiz.questions.map((q) => q.category))] : [];
  const currentQuestion = quiz?.questions[currentIndex];
  const totalQuestions = quiz?.questions.length ?? 0;

  const goNext = useCallback(() => {
    if (!quiz) return;
    setFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => Math.min(prev + 1, quiz.questions.length - 1));
    }, 150);
  }, [quiz]);

  const goPrev = useCallback(() => {
    setFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => Math.max(prev - 1, 0));
    }, 150);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        if (flipped) goNext();
        else setFlipped(true);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
      if (e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [flipped, goNext, goPrev]);

  const toggleGridCard = (id: string) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDownloadPDF = async () => {
    if (!quiz) return;
    try {
      const res = await fetch("/api/quiz/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quiz }),
      });
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fiszki-${quiz.topic.replace(/\s+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF error:", err);
    }
  };

  if (!quiz || !currentQuestion) return null;

  const catColor = getCategoryColor(currentQuestion.category, categories.indexOf(currentQuestion.category));

  return (
    <div className="min-h-screen p-4 pb-20">
      <HomeButton />
      <div className="max-w-[520px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl">📖</span>
            <div>
              <div className="font-extrabold text-lg text-foreground">{quiz.topic}</div>
              <div className="text-xs text-muted">Fiszki edukacyjne</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setView(view === "single" ? "grid" : "single")}
              className="px-3 py-1.5 bg-card rounded-lg border border-border text-sm font-bold text-muted hover:border-primary/50 transition-all cursor-pointer"
            >
              {view === "single" ? "📋 Wszystkie" : "🎴 Po jednej"}
            </button>
          </div>
        </div>

        {loadingImages && (
          <div className="text-xs text-muted text-center mb-2 animate-pulse-slow">
            🎨 Generuję obrazki w tle...
          </div>
        )}

        {view === "single" ? (
          /* Single card view */
          <>
            <ProgressBar value={((currentIndex + 1) / totalQuestions) * 100} className="mb-4" />

            <div className="text-center text-sm text-muted mb-3">
              Fiszka <span className="font-bold text-primary">{currentIndex + 1}</span> / {totalQuestions}
            </div>

            {/* Flip card */}
            <div
              className="perspective-1000 cursor-pointer mb-4"
              onClick={() => setFlipped((f) => !f)}
              style={{ minHeight: 300 }}
            >
              <div
                className={`preserve-3d relative w-full transition-transform duration-500 ease-in-out ${
                  flipped ? "rotate-y-180" : ""
                }`}
                style={{ minHeight: 300 }}
              >
                {/* Front — Question */}
                <div className="backface-hidden absolute inset-0 bg-card rounded-[20px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <span
                      className="text-xs font-bold px-3 py-1 rounded-full border-2"
                      style={{
                        background: catColor.bg,
                        color: catColor.color,
                        borderColor: catColor.borderColor,
                      }}
                    >
                      {currentQuestion.category}
                    </span>
                    <span className="text-2xl">{currentQuestion.emoji}</span>
                  </div>

                  {currentQuestion.imageUrl && (
                    <div className="flex justify-center mb-4">
                      <img
                        src={currentQuestion.imageUrl}
                        alt=""
                        className="w-32 h-32 rounded-xl object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-xl font-bold text-foreground text-center leading-relaxed">
                      {currentQuestion.sentence
                        ? currentQuestion.sentence.replace("___", "______")
                        : currentQuestion.questionText}
                    </div>
                  </div>

                  <div className="text-center text-xs text-muted mt-4">
                    Kliknij aby zobaczyć odpowiedź →
                  </div>
                </div>

                {/* Back — Answer */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 bg-card rounded-[20px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] flex flex-col">
                  <div className="text-xs text-muted font-bold uppercase tracking-wider mb-3">
                    Odpowiedź:
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <div className="text-2xl font-extrabold text-primary text-center">
                      {currentQuestion.correctAnswer}
                    </div>

                    <div className="bg-success-bg border-2 border-success-border rounded-xl p-4 text-sm text-foreground leading-relaxed text-center">
                      {currentQuestion.explanation}
                    </div>
                  </div>

                  <div className="text-center text-xs text-muted mt-4">
                    Kliknij aby wrócić do pytania
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex gap-3">
              <button
                onClick={goPrev}
                disabled={currentIndex === 0}
                className="flex-1 py-3 rounded-xl bg-card border-2 border-border font-bold text-foreground hover:border-primary/50 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Poprzednia
              </button>
              <button
                onClick={goNext}
                disabled={currentIndex >= totalQuestions - 1}
                className="flex-1 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Następna →
              </button>
            </div>

            {/* Actions */}
            <div className="mt-4 flex gap-2">
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                📄 PDF
              </Button>
              <Button
                onClick={() => router.push("/dashboard")}
                variant="ghost"
                size="sm"
                className="flex-1"
              >
                🏠 Dashboard
              </Button>
            </div>
          </>
        ) : (
          /* Grid view */
          <>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {quiz.questions.map((q, i) => {
                const isFlippedGrid = flippedCards.has(q.id);
                const color = getCategoryColor(q.category, categories.indexOf(q.category));
                return (
                  <div
                    key={q.id}
                    className="perspective-1000 cursor-pointer"
                    onClick={() => toggleGridCard(q.id)}
                    style={{ minHeight: 180 }}
                  >
                    <div
                      className={`preserve-3d relative w-full h-full transition-transform duration-500 ${
                        isFlippedGrid ? "rotate-y-180" : ""
                      }`}
                      style={{ minHeight: 180 }}
                    >
                      {/* Front */}
                      <div className="backface-hidden absolute inset-0 bg-card rounded-xl p-3 shadow-sm border border-border flex flex-col">
                        <div className="flex justify-between items-center mb-2">
                          <span
                            className="text-[9px] font-bold px-2 py-0.5 rounded-full border"
                            style={{ background: color.bg, color: color.color, borderColor: color.borderColor }}
                          >
                            {q.category}
                          </span>
                          <span className="text-sm">{q.emoji}</span>
                        </div>
                        {q.imageUrl && (
                          <div className="flex justify-center mb-2">
                            <img src={q.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover" />
                          </div>
                        )}
                        <div className="flex-1 flex items-center">
                          <div className="text-xs font-bold text-foreground leading-snug">
                            {q.sentence ? q.sentence.replace("___", "______") : q.questionText}
                          </div>
                        </div>
                        <div className="text-[10px] text-muted text-center mt-1">kliknij →</div>
                      </div>

                      {/* Back */}
                      <div className="backface-hidden rotate-y-180 absolute inset-0 bg-card rounded-xl p-3 shadow-sm border border-success-border flex flex-col">
                        <div className="text-[10px] text-muted font-bold uppercase mb-1">Odpowiedź:</div>
                        <div className="flex-1 flex flex-col items-center justify-center gap-2">
                          <div className="text-base font-extrabold text-primary text-center">
                            {q.correctAnswer}
                          </div>
                          <div className="text-[10px] text-muted leading-snug text-center">
                            {q.explanation}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2">
              <Button onClick={handleDownloadPDF} variant="outline" size="md" className="flex-1">
                📄 Pobierz PDF
              </Button>
              <Button onClick={() => router.push("/dashboard")} size="md" className="flex-1">
                🏠 Dashboard
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
