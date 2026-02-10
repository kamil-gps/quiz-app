"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Quiz, QuizResult } from "@/lib/types";
import { getQuiz, getResult } from "@/lib/storage";
import { getResultMessage, getCategoryColor } from "@/lib/constants";
import { formatTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { HomeButton } from "@/components/ui/HomeButton";

export default function SummaryPage({ params }: { params: Promise<{ quizId: string }> }) {
  const { quizId } = use(params);
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);

  useEffect(() => {
    const q = getQuiz(quizId);
    const r = getResult(quizId);
    if (q && r) {
      setQuiz(q);
      setResult(r);
    } else {
      router.replace("/dashboard");
    }
  }, [quizId, router]);

  if (!quiz || !result) return null;

  const { emoji, message } = getResultMessage(result.percentage);
  const categories = [...new Set(quiz.questions.map((q) => q.category))];

  // Stats per category
  const categoryStats = categories.map((cat) => {
    const catQuestions = quiz.questions.filter((q) => q.category === cat);
    const catAnswers = catQuestions.map((q) => result.answers.find((a) => a.questionId === q.id));
    const correct = catAnswers.filter((a) => a?.isCorrect).length;
    return { category: cat, correct, total: catQuestions.length };
  });

  const handleDownloadPDF = async () => {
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

  return (
    <div className="min-h-screen p-4 pb-20">
      <HomeButton />
      <div className="max-w-[520px] mx-auto">
        <div className="bg-card rounded-[20px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.08)] text-center animate-fade-in-up">
          {/* Result emoji */}
          <div className="text-7xl mb-2 animate-bounce-in">{emoji}</div>

          {/* Result message */}
          <div className="text-xl font-extrabold mb-5 leading-snug text-foreground">
            {quiz.userName}, {message}
          </div>

          {/* Score */}
          <div className="inline-block bg-surface rounded-2xl px-8 py-3 mb-6">
            <span className="text-5xl font-extrabold text-primary">{result.score}</span>
            <span className="text-2xl text-muted"> / {result.totalQuestions}</span>
          </div>

          {/* Stats row */}
          <div className="flex gap-2 mb-6">
            {categoryStats.map((stat, i) => {
              const color = getCategoryColor(stat.category, i);
              return (
                <div
                  key={stat.category}
                  className="flex-1 rounded-xl p-3 text-center border-2"
                  style={{ background: color.bg, borderColor: color.borderColor }}
                >
                  <div
                    className="text-[11px] font-bold mb-1 truncate"
                    style={{ color: color.color }}
                  >
                    {stat.category}
                  </div>
                  <div className="text-2xl font-extrabold" style={{ color: color.color }}>
                    {stat.correct}/{stat.total}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time */}
          <div className="text-sm text-muted mb-6">
            Czas: <span className="font-bold">{formatTime(result.totalTime)}</span>
            {" • "}
            Wynik: <span className="font-bold text-primary">{result.percentage}%</span>
          </div>

          {/* Review */}
          <div className="text-left">
            <div className="font-bold text-sm text-muted mb-2">Przegląd odpowiedzi:</div>
            <div className="max-h-80 overflow-y-auto space-y-1.5">
              {quiz.questions.map((q, i) => {
                const answer = result.answers[i];
                const isOk = answer?.isCorrect;
                const catColor = getCategoryColor(q.category, categories.indexOf(q.category));

                return (
                  <div
                    key={q.id}
                    className={`bg-surface rounded-lg p-2.5 border-l-4 ${
                      isOk ? "border-l-success" : "border-l-error"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <span>{isOk ? "✅" : "❌"}</span>
                      <span className="text-[11px] text-muted font-bold">#{i + 1}</span>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{
                          background: catColor.bg,
                          color: catColor.color,
                          borderColor: catColor.borderColor,
                        }}
                      >
                        {q.category}
                      </span>
                    </div>
                    <div className="text-[13px] text-foreground">
                      {q.sentence ? (
                        <>
                          {q.sentence.split("___").map((part, pi, arr) => (
                            <span key={pi}>
                              {part}
                              {pi < arr.length - 1 && (
                                isOk ? (
                                  <strong className="text-success">{q.correctAnswer}</strong>
                                ) : (
                                  <>
                                    <span className="text-error line-through">
                                      {answer?.selectedAnswer}
                                    </span>
                                    {" → "}
                                    <strong className="text-success">{q.correctAnswer}</strong>
                                  </>
                                )
                              )}
                            </span>
                          ))}
                        </>
                      ) : (
                        <>
                          {q.questionText}
                          {isOk ? (
                            <span className="text-success font-bold ml-1">{q.correctAnswer}</span>
                          ) : (
                            <>
                              <span className="text-error line-through ml-1">
                                {answer?.selectedAnswer}
                              </span>
                              {" → "}
                              <strong className="text-success">{q.correctAnswer}</strong>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 space-y-3">
            <Button
              onClick={handleDownloadPDF}
              variant="outline"
              size="lg"
              className="w-full"
            >
              📄 Pobierz fiszki PDF
            </Button>
            <Button
              onClick={() => router.push(`/quiz/${quizId}`)}
              variant="secondary"
              size="lg"
              className="w-full"
            >
              🔄 Rozwiąż quiz jeszcze raz!
            </Button>
            <Button
              onClick={() => router.push("/dashboard")}
              size="lg"
              className="w-full"
            >
              🏠 Nowy quiz
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
