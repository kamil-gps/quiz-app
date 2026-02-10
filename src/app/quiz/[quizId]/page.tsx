"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Quiz } from "@/lib/types";
import { getQuiz, saveResult } from "@/lib/storage";
import { addToHistory } from "@/lib/storage";
import { useQuiz } from "@/hooks/useQuiz";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getCategoryColor } from "@/lib/constants";
import { HomeButton } from "@/components/ui/HomeButton";

const LETTERS = ["A", "B", "C", "D"];

export default function QuizPage({ params }: { params: Promise<{ quizId: string }> }) {
  const { quizId } = use(params);
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const {
    currentIndex,
    answers,
    isAnswered,
    isCorrect,
    selectedIndex,
    score,
    currentQuestion,
    isLastQuestion,
    totalQuestions,
    progress,
    submitAnswer,
    nextQuestion,
    resetQuiz,
    getTotalTime,
  } = useQuiz(quiz);

  useEffect(() => {
    const q = getQuiz(quizId);
    if (q) {
      setQuiz(q);
    } else {
      router.replace("/dashboard");
    }
  }, [quizId, router]);

  // Track unique categories for color assignment
  const categories = quiz ? [...new Set(quiz.questions.map((q) => q.category))] : [];
  const getCatColor = (cat: string) => getCategoryColor(cat, categories.indexOf(cat));

  const handleNext = () => {
    if (isLastQuestion) {
      // Save result and navigate to summary
      const totalTime = getTotalTime();
      const percentage = Math.round((score / totalQuestions) * 100);

      saveResult({
        quizId,
        answers,
        score,
        totalQuestions,
        percentage,
        totalTime,
        completedAt: new Date().toISOString(),
      });

      addToHistory({
        quizId,
        topic: quiz!.topic,
        mode: "quiz",
        score,
        totalQuestions,
        percentage,
        completedAt: new Date().toISOString(),
      });

      router.push(`/quiz/${quizId}/summary`);
    } else {
      nextQuestion();
    }
  };

  if (!quiz || !currentQuestion) return null;

  const catColor = getCatColor(currentQuestion.category);

  return (
    <div className="min-h-screen p-4 pb-20">
      <HomeButton />
      <div className="max-w-[520px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl">{currentQuestion.emoji}</span>
            <div>
              <div className="font-extrabold text-lg text-foreground">{quiz.topic}</div>
              <div className="text-xs text-muted">Cześć {quiz.userName}! Powodzenia! 🍀</div>
            </div>
          </div>
          <div className="bg-card rounded-xl px-3.5 py-2 shadow-sm">
            <span className="font-extrabold text-primary text-lg">{currentIndex + 1}</span>
            <span className="text-muted text-sm"> / {totalQuestions}</span>
          </div>
        </div>

        {/* Progress bar */}
        <ProgressBar value={progress} className="mb-5" />

        {/* Question card */}
        <div
          key={currentIndex}
          className="bg-card rounded-[20px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] animate-fade-in"
        >
          {/* Category badge */}
          <div className="flex justify-between items-center mb-4">
            <span
              className="text-xs font-bold px-3.5 py-1 rounded-full border-2 inline-block"
              style={{
                background: catColor.bg,
                color: catColor.color,
                borderColor: catColor.borderColor,
              }}
            >
              {currentQuestion.category}
            </span>
            <span className="text-xs text-muted italic">
              Wybierz odpowiedź
            </span>
          </div>

          {/* Question / Sentence */}
          <div className="bg-surface rounded-xl p-4 mb-4">
            {currentQuestion.sentence ? (
              <>
                <div className="text-[11px] text-muted font-bold tracking-wider uppercase mb-2">
                  Uzupełnij zdanie:
                </div>
                <div className="text-xl font-medium text-foreground leading-relaxed">
                  {currentQuestion.sentence.split("___").map((part, i, arr) => (
                    <span key={i}>
                      {part}
                      {i < arr.length - 1 && (
                        <span
                          className={`inline-block px-4 py-0.5 rounded-lg font-bold text-lg mx-1 min-w-[80px] text-center transition-all border-2 ${
                            isAnswered
                              ? isCorrect
                                ? "border-success bg-success-bg text-success-text"
                                : "border-error bg-error-bg text-error-text"
                              : "border-dashed border-primary/50 bg-primary/10 text-primary"
                          }`}
                        >
                          {isAnswered ? currentQuestion.correctAnswer : "______"}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-xl font-medium text-foreground leading-relaxed">
                {currentQuestion.questionText}
              </div>
            )}
          </div>

          {/* Options */}
          {currentQuestion.options && (
            <div className="space-y-2 mb-2">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedIndex === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;
                let btnClass =
                  "flex items-center gap-3 w-full p-3.5 border-2 rounded-xl bg-card text-left font-semibold text-base transition-all cursor-pointer";
                let letterClass =
                  "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0";

                if (isAnswered) {
                  btnClass += " cursor-default";
                  if (isCorrectOption) {
                    btnClass += " !border-success !bg-success-bg !text-success-text";
                    letterClass += " bg-success-border";
                  } else if (isSelected && !isCorrect) {
                    btnClass += " !border-error !bg-error-bg !text-error-text";
                    letterClass += " bg-error-border";
                  } else {
                    btnClass += " opacity-35";
                    letterClass += " bg-surface";
                  }
                } else {
                  btnClass += " border-border text-foreground hover:border-primary/50 hover:bg-surface";
                  letterClass += " bg-surface text-muted";
                }

                return (
                  <button
                    key={idx}
                    onClick={() => !isAnswered && submitAnswer(option, idx)}
                    disabled={isAnswered}
                    className={btnClass}
                  >
                    <span className={letterClass}>{LETTERS[idx]}</span>
                    <span className="flex-1">{option}</span>
                    {isAnswered && isCorrectOption && (
                      <span className="ml-auto text-success">✔</span>
                    )}
                    {isAnswered && isSelected && !isCorrect && !isCorrectOption && (
                      <span className="ml-auto text-error">✘</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback */}
          {isAnswered && (
            <div
              className={`rounded-xl p-4 mt-3 mb-3 text-sm leading-relaxed border-2 animate-fade-in ${
                isCorrect
                  ? "border-success-border bg-[#F0FDF4] text-foreground"
                  : "border-warning-border bg-warning-bg text-foreground"
              }`}
            >
              {isCorrect ? (
                <>✅ {currentQuestion.encouragement} {currentQuestion.explanation}</>
              ) : (
                <>❌ {currentQuestion.explanation}</>
              )}
            </div>
          )}

          {/* Next button */}
          {isAnswered && (
            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl bg-primary text-white text-lg font-bold hover:bg-primary-hover transition-all cursor-pointer mt-1"
            >
              {isLastQuestion ? "Zobacz wynik 🎯" : "Następne pytanie →"}
            </button>
          )}
        </div>

        {/* Live score footer */}
        <div className="text-center mt-4 text-sm text-muted">
          Wynik: <span className="font-extrabold text-success">{score}</span> / {answers.length} poprawnych
        </div>
      </div>
    </div>
  );
}
