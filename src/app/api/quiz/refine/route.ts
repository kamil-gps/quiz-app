import { NextRequest, NextResponse } from "next/server";
import { generateQuizJSON } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { topic, userAge } = await req.json() as { topic: string; userAge: number };

    if (!topic) {
      return NextResponse.json({ error: "Brak tematu" }, { status: 400 });
    }

    const prompt = `Jesteś pomocnym nauczycielem. Uczeń (${userAge} lat) chce się uczyć o: "${topic}".

Zaproponuj DOKŁADNIE 4 bardziej sprecyzowane warianty tego tematu — rozwinięte, konkretniejsze wersje, które pomogą uczniowi lepiej dopasować quiz do swoich potrzeb.

Każda sugestia powinna:
- Być po polsku
- Mieć krótki tytuł (3-6 słów)
- Mieć opis (1 zdanie) wyjaśniający co dokładnie będzie w quizie
- Mieć pasujący emoji
- Być na różnym poziomie szczegółowości / z innej perspektywy

Odpowiedz WYŁĄCZNIE poprawnym JSON:

{
  "suggestions": [
    {
      "emoji": "🦕",
      "title": "Dinozaury drapieżne",
      "description": "Tyranozaur, Welociraptor i inne mięsożerne dinozaury — ich cechy, polowania i wyginięcie.",
      "topic": "Dinozaury drapieżne — Tyranozaur, Welociraptor i inne mięsożercy"
    }
  ]
}`;

    const jsonText = await generateQuizJSON(prompt);

    let parsed: { suggestions: { emoji: string; title: string; description: string; topic: string }[] };
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      const match = jsonText.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error("Nieprawidłowy format odpowiedzi");
      }
    }

    if (!parsed.suggestions || !Array.isArray(parsed.suggestions)) {
      throw new Error("Brak sugestii");
    }

    return NextResponse.json({ suggestions: parsed.suggestions.slice(0, 4) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Błąd";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
