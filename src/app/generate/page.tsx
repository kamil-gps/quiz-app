"use client";

import { useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { useQuizGeneration } from "@/hooks/useQuizGeneration";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { QuizMode } from "@/lib/types";
import { addToHistory } from "@/lib/storage";
import { HomeButton } from "@/components/ui/HomeButton";

function GenerateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: userLoading } = useUser();
  const { progress, quiz, generate } = useQuizGeneration();
  const started = useRef(false);

  const topic = searchParams.get("topic") || "";
  const mode = (searchParams.get("mode") || "quiz") as QuizMode;
  const withImages = searchParams.get("withImages") === "true";
  const questionCount = parseInt(searchParams.get("questionCount") || "10", 10);

  useEffect(() => {
    if (userLoading || !user || !topic || started.current) return;
    started.current = true;
    generate(topic, user.name, user.age, mode, withImages, questionCount);
  }, [userLoading, user, topic, mode, withImages, questionCount, generate]);

  useEffect(() => {
    if (quiz) {
      addToHistory({
        quizId: quiz.id,
        topic: quiz.topic,
        mode: quiz.mode,
        totalQuestions: quiz.questions.length,
        completedAt: new Date().toISOString(),
      });

      const timer = setTimeout(() => {
        if (mode === "flashcards") {
          router.replace(`/flashcards/${quiz.id}`);
        } else {
          router.replace(`/quiz/${quiz.id}`);
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [quiz, mode, router]);

  const loadingEmojis = ["📚", "🔬", "🎯", "✨", "🤖", "🧪", "📝", "🎨"];
  const emojiIndex = Math.floor(progress.progress / 15) % loadingEmojis.length;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <HomeButton />
      <div className="w-full max-w-md">
        <Card className="text-center">
          {progress.status === "error" ? (
            <>
              <div className="text-6xl mb-4">😅</div>
              <h2 className="text-xl font-extrabold text-foreground mb-2">Ups!</h2>
              <p className="text-muted mb-6">{progress.message}</p>
              <Button onClick={() => router.back()}>Spróbuj ponownie</Button>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4 animate-bounce-in">
                {loadingEmojis[emojiIndex]}
              </div>
              <h2 className="text-xl font-extrabold text-foreground mb-2">
                {progress.status === "done" ? "Gotowe!" : "Generuję quiz..."}
              </h2>
              <p className="text-muted mb-4">{progress.message}</p>
              <ProgressBar value={progress.progress} className="mb-2" />
              <p className="text-xs text-muted">{Math.round(progress.progress)}%</p>

              {/* Fun loading facts */}
              <div className="mt-6 p-4 bg-surface rounded-xl">
                <p className="text-sm text-muted italic">
                  {topic && `Przygotowuję pytania o: "${topic}"`}
                </p>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-pulse-slow">📚</div>
      </div>
    }>
      <GenerateContent />
    </Suspense>
  );
}
