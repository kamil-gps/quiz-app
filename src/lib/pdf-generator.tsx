import React from "react";
import { Document, Page, Text, View, StyleSheet, Image, Font } from "@react-pdf/renderer";
import { Quiz } from "./types";

// Register Nunito font for PDF
Font.register({
  family: "Nunito",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/nunito/v26/XRXI3I6Li01BKofiOc5wtlZ2di8HDIkhdTQ3j6zbXWjgeg.woff2",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/nunito/v26/XRXI3I6Li01BKofiOc5wtlZ2di8HDIkhdTA3j6zbXWjgeg.woff2",
      fontWeight: 700,
    },
    {
      src: "https://fonts.gstatic.com/s/nunito/v26/XRXI3I6Li01BKofiOc5wtlZ2di8HDIkhdQg3j6zbXWjgeg.woff2",
      fontWeight: 800,
    },
  ],
});

const s = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Nunito",
    backgroundColor: "#FAFBFF",
  },
  title: {
    fontSize: 20,
    fontWeight: 800,
    color: "#6366F1",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    border: "1.5pt solid #E2E8F0",
    marginBottom: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  badge: {
    fontSize: 7,
    fontWeight: 700,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: "#E0F2FE",
    color: "#0369A1",
  },
  emoji: {
    fontSize: 14,
  },
  question: {
    fontSize: 9,
    fontWeight: 700,
    color: "#1E293B",
    marginBottom: 8,
    lineHeight: 1.4,
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 6,
  },
  answerLabel: {
    fontSize: 7,
    fontWeight: 700,
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  answer: {
    fontSize: 11,
    fontWeight: 800,
    color: "#6366F1",
    marginBottom: 4,
  },
  explanation: {
    fontSize: 7,
    color: "#64748B",
    lineHeight: 1.4,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginBottom: 6,
    alignSelf: "center" as const,
  },
  footer: {
    position: "absolute",
    bottom: 16,
    left: 30,
    right: 30,
    textAlign: "center",
    fontSize: 8,
    color: "#94A3B8",
  },
});

interface FlashcardPDFProps {
  quiz: Quiz;
}

export function FlashcardPDF({ quiz }: FlashcardPDFProps) {
  // 4 cards per page (2x2)
  const pages: Quiz["questions"][] = [];
  for (let i = 0; i < quiz.questions.length; i += 4) {
    pages.push(quiz.questions.slice(i, i + 4));
  }

  return (
    <Document>
      {pages.map((pageQuestions, pageIndex) => (
        <Page key={pageIndex} size="A4" style={s.page}>
          <Text style={s.title}>📖 {quiz.topic}</Text>
          <Text style={s.subtitle}>
            Fiszki edukacyjne • {quiz.userName} • {new Date().toLocaleDateString("pl-PL")}
          </Text>

          <View style={s.grid}>
            {pageQuestions.map((q) => (
              <View key={q.id} style={s.card}>
                <View style={s.cardHeader}>
                  <Text style={s.badge}>{q.category}</Text>
                  <Text style={s.emoji}>{q.emoji}</Text>
                </View>

                {q.imageUrl && (
                  <Image src={q.imageUrl} style={s.image} />
                )}

                <Text style={s.question}>
                  {q.sentence
                    ? q.sentence.replace("___", "______")
                    : q.questionText}
                </Text>

                <View style={s.divider} />

                <Text style={s.answerLabel}>Odpowiedź:</Text>
                <Text style={s.answer}>{q.correctAnswer}</Text>
                <Text style={s.explanation}>{q.explanation}</Text>
              </View>
            ))}
          </View>

          <Text style={s.footer}>
            Strona {pageIndex + 1} / {pages.length} • Quiz Edukacyjny
          </Text>
        </Page>
      ))}
    </Document>
  );
}
