import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { questions, distractors, lessons } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  generateDistractors,
  generateLesson,
  isAIAvailable,
} from "@/lib/ai";

// GET /api/questions?id=123 — get a question with its distractors and lesson
export async function GET(req: NextRequest) {
  const questionId = Number(req.nextUrl.searchParams.get("id"));
  if (!questionId) {
    return NextResponse.json({ error: "Missing question id" }, { status: 400 });
  }

  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId));

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  // Check for cached distractors
  let [distractor] = await db
    .select()
    .from(distractors)
    .where(eq(distractors.questionId, questionId));

  // Generate distractors if missing and AI is available
  if (!distractor && isAIAvailable()) {
    try {
      const generated = await generateDistractors(
        question.text,
        question.answer,
        question.category
      );
      [distractor] = await db
        .insert(distractors)
        .values({
          questionId,
          options: JSON.stringify(generated.options),
          hint: generated.hint,
          generatedAt: new Date().toISOString(),
        })
        .returning();
    } catch (e) {
      console.error("Failed to generate distractors:", e);
    }
  }

  // Check for cached lesson
  let [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.questionId, questionId));

  // Generate lesson if missing and AI is available
  if (!lesson && isAIAvailable()) {
    try {
      const generated = await generateLesson(
        question.text,
        question.answer,
        question.category
      );
      [lesson] = await db
        .insert(lessons)
        .values({
          questionId,
          text: generated.text,
          generatedAt: new Date().toISOString(),
        })
        .returning();
    } catch (e) {
      console.error("Failed to generate lesson:", e);
    }
  }

  // Parse distractors and build MC options
  const allDistractors: string[] = distractor
    ? JSON.parse(distractor.options)
    : [];

  // Stage 2: all 4 distractors + correct answer (5 options), shuffled
  const mc5Options = shuffle([...allDistractors, question.answer]);

  // Stage 3: 2 least-plausible distractors (index 2,3) + correct answer (3 options), shuffled
  const mc3Options = shuffle([
    ...allDistractors.slice(2, 4),
    question.answer,
  ]);

  return NextResponse.json({
    id: question.id,
    category: question.category,
    normalizedCategory: question.normalizedCategory,
    text: question.text,
    mc5Options,
    mc3Options,
    hint: distractor?.hint || "",
    lesson: lesson?.text || "",
    difficulty: question.difficulty,
  });
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
