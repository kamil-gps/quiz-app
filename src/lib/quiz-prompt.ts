import { DifficultyLevel, QuizMode } from "./types";
import { DIFFICULTY_CONFIG, AGE_DIFFICULTY_MAP } from "./constants";

export function buildQuizPrompt(
  topic: string,
  userName: string,
  userAge: number,
  mode: QuizMode,
  questionCount: number
): string {
  const difficulty: DifficultyLevel = AGE_DIFFICULTY_MAP[userAge] || "medium";
  const config = DIFFICULTY_CONFIG[difficulty];

  return `Jesteś pomocnym nauczycielem tworzącym quiz edukacyjny dla dziecka.

UCZEŃ: ${userName}, ${userAge} lat
TEMAT: ${topic}
TRYB: ${mode === "quiz" ? "Quiz interaktywny" : "Fiszki edukacyjne"}
POZIOM TRUDNOŚCI: ${difficulty} (${config.label})

ZASADY:
1. Wygeneruj dokładnie ${questionCount} pytań na temat "${topic}".
2. WSZYSTKIE pytania to typ "multiple_choice" z DOKŁADNIE 4 opcjami odpowiedzi.
3. ${config.style}
4. Każde pytanie MUSI mieć:
   - emoji (1 emotikon związany z tematem pytania)
   - category (krótka kategoria/podtemat, np. "Fakty", "Daty", "Definicje", "Ciekawostki")
   - questionText (treść pytania po polsku)
   - sentence (zdanie z luką ___ do uzupełnienia — ZAWSZE dołącz to pole)
   - type: "multiple_choice" (zawsze)
   - options (tablica DOKŁADNIE 4 opcji)
   - correctAnswer (poprawna odpowiedź tekstem)
   - correctIndex (indeks poprawnej odpowiedzi w options, 0-3)
   - explanation (wyjaśnienie DLACZEGO to jest poprawna odpowiedź — edukacyjne, motywujące, nigdy krytykujące. Gdy dziecko odpowie źle, to wyjaśnienie powinno UCZYĆ, nie krytykować)
   - encouragement (krótka pochwała gdy dziecko odpowie poprawnie, np. "Brawo! 🎉", "Super! Świetnie to wiesz! 🌟")
   - imagePrompt (krótki opis obrazka po ANGIELSKU do wygenerowania ilustracji, styl cartoon/dziecięcy, np. "cute cartoon dinosaur eating leaves")

5. WYJAŚNIENIA (explanation) — TO NAJWAŻNIEJSZE:
   - Muszą być EDUKACYJNE — dziecko musi się czegoś nauczyć z wyjaśnienia
   - Muszą tłumaczyć DLACZEGO ta odpowiedź jest poprawna
   - Mogą zawierać ciekawostki
   - Nigdy nie krytykuj dziecka — motywuj
   - Dla złej odpowiedzi: "Hmm, to nie ta odpowiedź. [wyjaśnienie]"
   - Dla dobrej odpowiedzi: "[pochwała]! [ciekawy fakt/wyjaśnienie]"

6. ENCOURAGEMENT — krótkie (1 zdanie), entuzjastyczne, z emoji

7. Pytania powinny być zróżnicowane — różne podtematy, różne kategorie.
8. Mieszaj kolejność poprawnych odpowiedzi w multiple_choice (correctIndex nie zawsze na tej samej pozycji).
9. Opcje w multiple_choice powinny być wiarygodne — nie oczywiste błędy.

Odpowiedz WYŁĄCZNIE poprawnym JSON (bez markdown, bez komentarzy):

{
  "questions": [
    {
      "emoji": "🦕",
      "category": "Fakty",
      "questionText": "Jak nazywał się największy dinozaur?",
      "sentence": "Największy dinozaur to ___.",
      "type": "multiple_choice",
      "options": ["Tyranozaur", "Argentynozaur", "Triceratops", "Stegozaur"],
      "correctAnswer": "Argentynozaur",
      "correctIndex": 1,
      "explanation": "Argentynozaur to jeden z największych dinozaurów jakie kiedykolwiek żyły! Mógł ważyć aż 70 ton — tyle co 10 słoni! 🐘",
      "encouragement": "Brawo! Znasz się na dinozaurach! 🦕",
      "imagePrompt": "cute cartoon argentinosaur dinosaur, very large, friendly, children illustration"
    }
  ]
}`;
}
