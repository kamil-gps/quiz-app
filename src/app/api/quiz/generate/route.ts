import { NextRequest } from "next/server";
import { generateQuizJSON } from "@/lib/gemini";
import { buildQuizPrompt } from "@/lib/quiz-prompt";
import { Quiz, QuizMode, QuizQuestion } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { AGE_DIFFICULTY_MAP } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const { topic, userName, userAge, mode, withImages, questionCount } = await req.json() as {
      topic: string;
      userName: string;
      userAge: number;
      mode: QuizMode;
      withImages: boolean;
      questionCount: number;
    };

    if (!topic || !userName || !userAge) {
      return new Response("Brak wymaganych pól", { status: 400 });
    }

    const count = [5, 10, 20].includes(questionCount) ? questionCount : 10;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: Record<string, unknown>) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        };

        try {
          send({ progress: 15, message: "Tworzę pytania na temat: " + topic + "..." });

          const prompt = buildQuizPrompt(topic, userName, userAge, mode, count);

          send({ progress: 30, message: "Generuję quiz z AI... 🤖" });

          const jsonText = await generateQuizJSON(prompt);

          send({ progress: 70, message: "Przetwarzam odpowiedzi..." });

          let parsed: { questions: Omit<QuizQuestion, "id">[] };
          try {
            parsed = JSON.parse(jsonText);
          } catch {
            const match = jsonText.match(/\{[\s\S]*\}/);
            if (match) {
              parsed = JSON.parse(match[0]);
            } else {
              throw new Error("Nieprawidłowy format odpowiedzi AI");
            }
          }

          if (!parsed.questions || !Array.isArray(parsed.questions)) {
            throw new Error("Brak pytań w odpowiedzi AI");
          }

          const questions: QuizQuestion[] = parsed.questions.map((q, i) => ({
            ...q,
            id: generateId(),
            emoji: q.emoji || "❓",
            category: q.category || "Ogólne",
            type: q.type || "multiple_choice",
            options: q.options || [],
            correctIndex: q.correctIndex ?? 0,
            acceptableAnswers: q.acceptableAnswers || [],
            explanation: q.explanation || "Poprawna odpowiedź to: " + q.correctAnswer,
            encouragement: q.encouragement || "Brawo! 🎉",
            imagePrompt: q.imagePrompt || `cute cartoon illustration about ${topic}, question ${i + 1}`,
          }));

          send({ progress: 85, message: "Prawie gotowe! 🎯" });

          const quiz: Quiz = {
            id: generateId(),
            topic,
            difficulty: AGE_DIFFICULTY_MAP[userAge] || "medium",
            mode,
            questions,
            createdAt: new Date().toISOString(),
            userName,
            userAge,
            withImages,
          };

          send({ progress: 95, message: "Zapisuję quiz..." });
          send({ quiz });
          send({ progress: 100, message: "Gotowe! 🎉" });

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (err) {
          const message = err instanceof Error ? err.message : "Nieznany błąd";
          send({ progress: 0, message: "Błąd: " + message, error: true });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Błąd serwera";
    return new Response(message, { status: 500 });
  }
}
