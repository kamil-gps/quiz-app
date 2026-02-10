import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { prompts } = await req.json() as { prompts: { questionId: string; prompt: string }[] };

    if (!prompts || !Array.isArray(prompts)) {
      return NextResponse.json({ error: "Brak promptów" }, { status: 400 });
    }

    // Generate images one at a time to avoid rate limits
    const results: { questionId: string; imageUrl: string | null }[] = [];

    for (const item of prompts) {
      const imageUrl = await generateImage(item.prompt);
      results.push({ questionId: item.questionId, imageUrl });
    }

    return NextResponse.json({ images: results });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Błąd generowania obrazków";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
