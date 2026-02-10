"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AGE_OPTIONS } from "@/lib/constants";

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading, login } = useUser();
  const [name, setName] = useState("");
  const [age, setAge] = useState<number | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && age) {
      login(name.trim(), age);
      router.push("/dashboard");
    }
  };

  if (loading) return null;
  if (user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="text-7xl mb-4">🎓</div>
          <h1 className="text-3xl font-extrabold text-foreground mb-2">Quiz Edukacyjny</h1>
          <p className="text-muted text-lg">Twój pomocnik do nauki!</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Jak masz na imię?"
              placeholder="Wpisz swoje imię..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              autoFocus
            />

            <div>
              <label className="block text-sm font-bold text-muted mb-3 uppercase tracking-wider">
                Ile masz lat?
              </label>
              <div className="grid grid-cols-5 gap-2">
                {AGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAge(opt.value)}
                    className={`py-3 px-1 rounded-xl text-center font-bold transition-all cursor-pointer border-2 ${
                      age === opt.value
                        ? "bg-primary text-white border-primary shadow-md scale-105"
                        : "bg-surface text-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="text-lg">{opt.emoji}</div>
                    <div className="text-sm">{opt.value}</div>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!name.trim() || !age}
            >
              Zaczynamy! 🚀
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
