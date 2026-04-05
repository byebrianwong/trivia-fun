import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { questions, responses, sessions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { checkAnswer } from "@/lib/matching";

// POST /api/answer — submit an answer
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { sessionId, questionId, answer, stage } = body as {
    sessionId: string;
    questionId: number;
    answer: string;
    stage: "typed" | "mc5" | "mc3" | "revealed";
  };

  if (!sessionId || !questionId || !stage) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId));

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  let correct = false;
  let points = 0;

  if (stage === "revealed") {
    // Player saw the answer without guessing correctly
    correct = false;
    points = 0;
  } else if (stage === "typed") {
    correct = checkAnswer(answer, question.answer);
    points = correct ? 3 : 0;
  } else if (stage === "mc5" || stage === "mc3") {
    // For MC stages, exact match against the correct answer
    correct = answer.trim().toLowerCase() === question.answer.trim().toLowerCase();
    points = correct ? (stage === "mc5" ? 2 : 1) : 0;
  }

  // Only record the response if the answer is correct or it's the final reveal
  if (correct || stage === "revealed") {
    await db.insert(responses).values({
      sessionId,
      questionId,
      stageAnswered: correct ? stage : "revealed",
      points,
      answeredAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    correct,
    points,
    correctAnswer: correct || stage === "revealed" ? question.answer : undefined,
    stage,
  });
}
