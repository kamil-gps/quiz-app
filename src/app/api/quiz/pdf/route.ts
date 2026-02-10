import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { FlashcardPDF } from "@/lib/pdf-generator";
import { Quiz } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { quizId, quiz: quizData } = await req.json() as { quizId?: string; quiz?: Quiz };

    // Quiz data must be sent from client since server doesn't have localStorage
    // Client will need to send quiz data directly
    if (!quizData && !quizId) {
      return NextResponse.json({ error: "Brak danych quizu" }, { status: 400 });
    }

    // If quizId is provided but no quiz data, client needs to send quiz
    if (!quizData) {
      return NextResponse.json(
        { error: "Wyślij dane quizu w body (quiz)" },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfBuffer = await renderToBuffer(
      React.createElement(FlashcardPDF, { quiz: quizData }) as any
    );

    return new Response(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="fiszki-${quizData.topic.replace(/\s+/g, "-")}.pdf"`,
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    const message = err instanceof Error ? err.message : "Błąd generowania PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
