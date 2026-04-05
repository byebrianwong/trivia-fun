import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  normalizedCategory: text("normalized_category").notNull(),
  text: text("text").notNull(),
  answer: text("answer").notNull(),
  difficulty: integer("difficulty"), // 1-5 normalized from Jeopardy dollar values
  source: text("source").default("j-archive"),
});

export const distractors = sqliteTable("distractors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionId: integer("question_id")
    .notNull()
    .references(() => questions.id)
    .unique(),
  options: text("options").notNull(), // JSON array of 4 wrong answers, ranked by plausibility
  hint: text("hint").notNull(),
  generatedAt: text("generated_at").notNull(),
});

export const lessons = sqliteTable("lessons", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionId: integer("question_id")
    .notNull()
    .references(() => questions.id)
    .unique(),
  text: text("text").notNull(),
  generatedAt: text("generated_at").notNull(),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(), // nanoid
  category: text("category"), // null = random
  questionCount: integer("question_count").notNull(),
  startedAt: text("started_at").notNull(),
  completedAt: text("completed_at"),
});

export const responses = sqliteTable("responses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("session_id")
    .notNull()
    .references(() => sessions.id),
  questionId: integer("question_id")
    .notNull()
    .references(() => questions.id),
  stageAnswered: text("stage_answered").notNull(), // typed, mc5, mc3, revealed
  points: integer("points").notNull(),
  answeredAt: text("answered_at").notNull(),
});
