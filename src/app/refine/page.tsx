"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { Card } from "@/components/ui/Card";
import { HomeButton } from "@/components/ui/HomeButton";
import { QuizMode } from "@/lib/types";

interface Suggestion {
  emoji: string;
  title: string;
  description: string;
  topic: string;
}

function RefineContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: userLoading } = useUser();

  const originalTopic = searchParams.get("topic") || "";
  const mode = (searchParams.get("mode") || "quiz") as QuizMode;
  const questionCount = searchParams.get("questionCount") || "10";
  const withImages = searchParams.get("withImages") || "false";

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (userLoading || !user || !originalTopic) return;

    const fetchSuggestions = async () => {
      try {
        const res = await fetch("/api/quiz/refine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: originalTopic, userAge: user.age }),
        });

        if (!res.ok) throw new Error("Nie udało się pobrać sugestii");

        const data = await res.json();
        setSuggestions(data.suggestions || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Błąd");
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [userLoading, user, originalTopic]);

  const handleSelect = (topic: string) => {
    const params = new URLSearchParams({
      topic,
      mode,
      questionCount,
      withImages,
    });
    router.push(`/generate?${params.toString()}`);
  };

  if (userLoading || !user) return null;

  return (
    <div className="min-h-screen p-4 pb-20">
      <HomeButton />
      <div className="max-w-lg mx-auto pt-2">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-2xl font-extrabold text-foreground mb-1">
            Doprecyzuj temat
          </h1>
          <p className="text-muted text-sm">
            AI zaproponowało kilka wariantów tematu &quot;{originalTopic}&quot;.
            Wybierz ten, który Ci najbardziej odpowiada!
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
            <div className="text-5xl mb-4 animate-bounce-in">🤔</div>
            <p className="text-muted font-bold">Analizuję temat...</p>
            <div className="mt-4 w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        ) : error ? (
          <Card className="text-center">
            <div className="text-5xl mb-4">😅</div>
            <p className="text-muted mb-4">{error}</p>
            <button
              onClick={() => handleSelect(originalTopic)}
              className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover transition-colors cursor-pointer"
            >
              Kontynuuj z oryginalnym tematem
            </button>
          </Card>
        ) : (
          <div className="space-y-3 animate-fade-in-up">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSelect(s.topic)}
                className="w-full text-left p-4 bg-card rounded-2xl border-2 border-border hover:border-primary hover:shadow-md transition-all cursor-pointer group"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-3xl shrink-0 group-hover:scale-110 transition-transform">
                    {s.emoji}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-foreground mb-0.5">
                      {s.title}
                    </div>
                    <div className="text-sm text-muted leading-snug">
                      {s.description}
                    </div>
                  </div>
                  <div className="text-muted text-lg shrink-0 mt-1 group-hover:translate-x-1 transition-transform">
                    →
                  </div>
                </div>
              </button>
            ))}

            {/* Original topic option */}
            <div className="pt-2">
              <button
                onClick={() => handleSelect(originalTopic)}
                className="w-full text-center py-3 px-4 text-sm font-bold text-muted hover:text-primary border-2 border-dashed border-border hover:border-primary/50 rounded-xl transition-all cursor-pointer"
              >
                ✏️ Użyj oryginalnego tematu: &quot;{originalTopic}&quot;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RefinePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-4xl animate-pulse-slow">🤔</div>
        </div>
      }
    >
      <RefineContent />
    </Suspense>
  );
}
