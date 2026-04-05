import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sessions, questions, responses, distractors, lessons } from "@/db/schema";
import { eq, sql, and } from "drizzle-orm";
import { nanoid } from "nanoid";

// POST /api/sessions — start a new game session
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { category, questionCount = 15 } = body as {
    category?: string;
    questionCount?: number;
  };

  const count = Math.min(Math.max(questionCount, 5), 25);

  // Pick random questions, filtered by category if provided
  const where = category ? eq(questions.normalizedCategory, category) : undefined;

  const questionRows = await db
    .select({ id: questions.id })
    .from(questions)
    .innerJoin(distractors, eq(questions.id, distractors.questionId))
    .innerJoin(lessons, eq(questions.id, lessons.questionId))
    .where(where)
    .orderBy(sql`RANDOM()`)
    .limit(count);

  if (questionRows.length === 0) {
    return NextResponse.json({ error: "No questions available for this category" }, { status: 404 });
  }

  const sessionId = nanoid(12);
  await db.insert(sessions).values({
    id: sessionId,
    category: category || null,
    questionCount: questionRows.length,
    startedAt: new Date().toISOString(),
  });

  return NextResponse.json({
    sessionId,
    questionIds: questionRows.map((q) => q.id),
    totalQuestions: questionRows.length,
  });
}

// GET /api/sessions?id=xxx — get session summary
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("id");
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session id" }, { status: 400 });
  }

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId));

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const resps = await db
    .select({
      questionId: responses.questionId,
      stageAnswered: responses.stageAnswered,
      points: responses.points,
      category: questions.normalizedCategory,
      questionText: questions.text,
      answer: questions.answer,
    })
    .from(responses)
    .innerJoin(questions, eq(responses.questionId, questions.id))
    .where(eq(responses.sessionId, sessionId))
    .orderBy(responses.answeredAt);

  const totalPoints = resps.reduce((sum, r) => sum + r.points, 0);
  const maxPoints = resps.length * 3;
  const stageBreakdown = {
    typed: resps.filter((r) => r.stageAnswered === "typed").length,
    mc5: resps.filter((r) => r.stageAnswered === "mc5").length,
    mc3: resps.filter((r) => r.stageAnswered === "mc3").length,
    revealed: resps.filter((r) => r.stageAnswered === "revealed").length,
  };
  const categories = [...new Set(resps.map((r) => r.category))];

  return NextResponse.json({
    session,
    totalPoints,
    maxPoints,
    stageBreakdown,
    categories,
    responses: resps,
    totalQuestions: session.questionCount,
    answeredQuestions: resps.length,
  });
}
