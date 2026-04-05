"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const CATEGORY_EMOJI: Record<string, string> = {
  History: "\u{1F30E}",
  Science: "\u{1F52C}",
  Geography: "\u{1F5FA}",
  Literature: "\u{1F4DA}",
  "Pop Culture": "\u{1F3AC}",
  Sports: "\u26BD",
  "Food & Drink": "\u{1F37D}",
  "Art & Music": "\u{1F3A8}",
  Language: "\u{1F4AC}",
  Miscellaneous: "\u{1F3B2}",
};

interface Category {
  name: string;
  count: number;
}

export default function Home() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [questionCount, setQuestionCount] = useState(15);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  async function startSession(category?: string) {
    setStarting(true);
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, questionCount }),
    });
    const data = await res.json();
    if (data.sessionId) {
      router.push(`/play/${data.sessionId}?q=${data.questionIds.join(",")}`);
    }
    setStarting(false);
  }

  const totalQuestions = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold">
            trivia<span className="text-[var(--accent)]">fun</span>
          </h1>
          <p className="text-[var(--muted)] text-sm mt-1">
            Learn something every question
          </p>
        </div>

        {/* Question count selector */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="text-sm text-[var(--muted)]">Questions:</span>
          {[10, 15, 25].map((n) => (
            <button
              key={n}
              onClick={() => setQuestionCount(n)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                questionCount === n
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center text-[var(--muted)]">
            Loading categories...
          </div>
        ) : (
          <>
            <button
              onClick={() => startSession()}
              disabled={starting}
              className="w-full mb-4 p-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl font-semibold text-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              {starting
                ? "Starting..."
                : `Random (${totalQuestions} questions)`}
            </button>

            <div className="grid grid-cols-2 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => startSession(cat.name)}
                  disabled={starting}
                  className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl text-center hover:border-[var(--accent)] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <div className="text-2xl mb-1">
                    {CATEGORY_EMOJI[cat.name] || "\u{1F3B2}"}
                  </div>
                  <div className="text-sm font-semibold">{cat.name}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {cat.count} questions
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
