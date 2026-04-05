import { NextResponse } from "next/server";
import { db } from "@/db";
import { questions } from "@/db/schema";
import { sql } from "drizzle-orm";

export async function GET() {
  const rows = await db
    .select({
      name: questions.normalizedCategory,
      count: sql<number>`count(*)`,
    })
    .from(questions)
    .groupBy(questions.normalizedCategory)
    .orderBy(questions.normalizedCategory);

  return NextResponse.json(rows);
}
