/**
 * AI generation for distractors, hints, and lessons using OpenAI gpt-4o-mini.
 * All results are cached in the database so each question only costs one API call.
 */

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

interface DistractorResult {
  options: string[]; // 4 wrong answers, ordered most to least plausible
  hint: string;
}

interface LessonResult {
  text: string;
}

async function callOpenAI(prompt: string): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY not set");
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API error: ${res.status} ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

export async function generateDistractors(
  questionText: string,
  correctAnswer: string,
  category: string
): Promise<DistractorResult> {
  const prompt = `Given this trivia question: "${questionText}" with correct answer "${correctAnswer}" in category "${category}", generate:
1. Four plausible but incorrect answers, ordered from most plausible to least plausible
2. A one-sentence hint that nudges toward the answer without giving it away

Respond ONLY in this exact JSON format, no other text:
{"options": ["most plausible wrong", "second", "third", "least plausible wrong"], "hint": "hint text"}`;

  const raw = await callOpenAI(prompt);
  // Extract JSON from the response (handle potential markdown code blocks)
  const jsonStr = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(jsonStr);
}

export async function generateLesson(
  questionText: string,
  correctAnswer: string,
  category: string
): Promise<LessonResult> {
  const prompt = `For this trivia question: "${questionText}" (answer: "${correctAnswer}", category: "${category}"), write a 2-3 sentence "Did you know?" blurb that teaches something genuinely interesting about the topic. Focus on surprising facts, historical context, or connections most people wouldn't know. Be specific with numbers and details.

Respond with ONLY the text of the blurb, no quotes or formatting.`;

  const text = await callOpenAI(prompt);
  return { text: text.trim() };
}

export function isAIAvailable(): boolean {
  return !!OPENAI_API_KEY;
}
