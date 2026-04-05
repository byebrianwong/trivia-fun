"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";

type Stage = "typing" | "mc5" | "mc3" | "learning" | "summary";

interface QuestionData {
  id: number;
  category: string;
  normalizedCategory: string;
  text: string;
  mc5Options: string[];
  mc3Options: string[];
  hint: string;
  lesson: string;
}

interface ResponseRecord {
  questionId: number;
  stage: string;
  points: number;
  correctAnswer: string;
  category: string;
  questionText: string;
}

export default function PlayPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [questionIds, setQuestionIds] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [stage, setStage] = useState<Stage>("typing");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    correctAnswer: string;
    points: number;
    stage: string;
  } | null>(null);
  const [responses, setResponses] = useState<ResponseRecord[]>([]);
  const [timerWidth, setTimerWidth] = useState(100);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);

  // Fetch session data to get question IDs
  useEffect(() => {
    async function init() {
      const res = await fetch(`/api/sessions?id=${sessionId}`);
      const data = await res.json();
      if (data.session) {
        // Session exists, get question IDs from URL hash or refetch
        const qParam = new URLSearchParams(window.location.search).get("q");
        if (qParam) {
          setQuestionIds(qParam.split(",").map(Number));
        }
      }
      setInitialized(true);
    }
    init();
  }, [sessionId]);

  const loadQuestion = useCallback(
    async (index: number) => {
      if (questionIds.length === 0) return;
      if (index >= questionIds.length) {
        setStage("summary");
        return;
      }
      setLoading(true);
      const res = await fetch(`/api/questions?id=${questionIds[index]}`);
      const data = await res.json();
      setQuestion(data);
      setStage("typing");
      setTypedAnswer("");
      setSelectedOption(null);
      setFeedback(null);
      setTimerWidth(100);
      setLoading(false);
    },
    [questionIds]
  );

  useEffect(() => {
    if (initialized && questionIds.length > 0) {
      loadQuestion(0);
    }
  }, [initialized, questionIds, loadQuestion]);

  const totalQuestions = questionIds.length;

  // Visual-only timer that ticks down
  useEffect(() => {
    if (stage === "learning" || stage === "summary" || loading) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    setTimerWidth(100);
    timerRef.current = setInterval(() => {
      setTimerWidth((prev) => Math.max(0, prev - 0.33));
    }, 100);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [stage, currentIndex, loading]);

  // Focus input when entering typing stage
  useEffect(() => {
    if (stage === "typing" && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [stage, currentIndex]);

  async function submitAnswer(answer: string, answerStage: string) {
    const res = await fetch("/api/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        questionId: question!.id,
        answer,
        stage: answerStage,
      }),
    });
    return res.json();
  }

  async function handleTypedSubmit() {
    if (!typedAnswer.trim()) return;
    const result = await submitAnswer(typedAnswer, "typed");
    if (result.correct) {
      setFeedback({
        correct: true,
        correctAnswer: result.correctAnswer,
        points: result.points,
        stage: "typed",
      });
      setStage("learning");
    } else {
      setStage("mc5");
      setTimerWidth(100);
    }
  }

  async function handleMC5Select(option: string) {
    setSelectedOption(option);
    const result = await submitAnswer(option, "mc5");
    if (result.correct) {
      setFeedback({
        correct: true,
        correctAnswer: result.correctAnswer,
        points: result.points,
        stage: "mc5",
      });
      setStage("learning");
    } else {
      setTimeout(() => {
        setSelectedOption(null);
        setStage("mc3");
        setTimerWidth(100);
      }, 600);
    }
  }

  async function handleMC3Select(option: string) {
    setSelectedOption(option);
    const result = await submitAnswer(option, "mc3");
    if (result.correct) {
      setFeedback({
        correct: true,
        correctAnswer: result.correctAnswer,
        points: result.points,
        stage: "mc3",
      });
      setStage("learning");
    } else {
      const revealResult = await submitAnswer("", "revealed");
      setFeedback({
        correct: false,
        correctAnswer: revealResult.correctAnswer,
        points: 0,
        stage: "revealed",
      });
      setTimeout(() => setStage("learning"), 600);
    }
  }

  function handleNextQuestion() {
    if (feedback && question) {
      setResponses((prev) => [
        ...prev,
        {
          questionId: question.id,
          stage: feedback.stage,
          points: feedback.points,
          correctAnswer: feedback.correctAnswer,
          category: question.normalizedCategory,
          questionText: question.text,
        },
      ]);
    }
    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    loadQuestion(nextIndex);
  }

  const stageDots = ["typing", "mc5", "mc3", "learning"] as const;
  function getDotClass(dotStage: string) {
    const stageOrder = { typing: 0, mc5: 1, mc3: 2, learning: 3 };
    const current = stageOrder[stage as keyof typeof stageOrder] ?? 0;
    const dot = stageOrder[dotStage as keyof typeof stageOrder] ?? 0;
    if (dot < current) return "bg-[var(--success)]";
    if (dot === current) return "bg-[var(--accent)]";
    return "bg-[var(--border)]";
  }

  if (!initialized || (loading && !question)) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <div className="text-[var(--muted)]">Loading...</div>
      </main>
    );
  }

  // SUMMARY SCREEN
  if (stage === "summary") {
    const totalPoints = responses.reduce((s, r) => s + r.points, 0);
    const breakdown = {
      typed: responses.filter((r) => r.stage === "typed").length,
      mc5: responses.filter((r) => r.stage === "mc5").length,
      mc3: responses.filter((r) => r.stage === "mc3").length,
      revealed: responses.filter((r) => r.stage === "revealed").length,
    };
    const categories = [...new Set(responses.map((r) => r.category))];
    const correct = responses.filter((r) => r.points > 0).length;

    return (
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[var(--card)] rounded-2xl p-6 animate-slide-up">
          <div className="text-center mb-5">
            <div className="text-5xl font-extrabold text-[var(--success)]">
              {correct}/{responses.length}
            </div>
            <div className="text-sm text-[var(--muted)] mt-1">
              questions answered correctly
            </div>
          </div>

          <div className="flex gap-0.5 mb-2">
            {responses.map((r, i) => {
              const color =
                r.stage === "typed"
                  ? "bg-[var(--accent)]"
                  : r.stage === "mc5"
                    ? "bg-[var(--warning)]"
                    : r.stage === "mc3"
                      ? "bg-[var(--info)]"
                      : "bg-[var(--border)]";
              return (
                <div key={i} className={`h-6 flex-1 rounded-sm ${color}`} />
              );
            })}
          </div>
          <div className="flex gap-3 text-xs text-[var(--muted)] mb-4">
            <span>
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent)] mr-1 align-middle" />
              Typed ({breakdown.typed})
            </span>
            <span>
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--warning)] mr-1 align-middle" />
              MC5 ({breakdown.mc5})
            </span>
            <span>
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--info)] mr-1 align-middle" />
              MC3 ({breakdown.mc3})
            </span>
            <span>
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--border)] mr-1 align-middle" />
              Revealed ({breakdown.revealed})
            </span>
          </div>

          <div className="flex justify-between py-3 border-b border-[var(--border)]">
            <span className="text-sm text-[var(--muted)]">Points earned</span>
            <span className="font-bold">{totalPoints}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-[var(--border)]">
            <span className="text-sm text-[var(--muted)]">Things learned</span>
            <span className="font-bold text-[var(--success)]">
              {responses.length}
            </span>
          </div>

          <div className="mt-4">
            <div className="text-xs text-[var(--muted)] mb-2">
              Topics you explored:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <span
                  key={c}
                  className="px-3 py-1 bg-[var(--background)] border border-[var(--border)] rounded-full text-xs"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <button
            onClick={() => router.push("/")}
            className="w-full mt-6 p-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl font-semibold transition-colors cursor-pointer"
          >
            Play Again
          </button>
        </div>
      </main>
    );
  }

  if (!question) return null;

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-[var(--card)] rounded-2xl p-6 animate-fade-in" key={currentIndex}>
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <span className="inline-block bg-[var(--accent)] text-white text-xs px-3 py-1 rounded-full font-medium">
              {question.category}
            </span>
            <span className="text-xs text-[var(--muted)]">
              {currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          {stage === "mc5" && (
            <div className="inline-block bg-[var(--border)] text-[var(--muted)] text-[10px] px-2 py-0.5 rounded-full mb-2">
              easier: pick from 5
            </div>
          )}
          {stage === "mc3" && (
            <div className="inline-block bg-[var(--border)] text-[var(--muted)] text-[10px] px-2 py-0.5 rounded-full mb-2">
              easiest: pick from 3
            </div>
          )}

          <h2 className="text-xl font-semibold leading-relaxed mb-4">
            {question.text}
          </h2>

          {/* Timer */}
          {stage !== "learning" && (
            <div className="h-1 bg-[var(--border)] rounded-full mb-5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-100 ease-linear"
                style={{
                  width: `${timerWidth}%`,
                  background:
                    timerWidth > 50
                      ? "var(--accent)"
                      : timerWidth > 25
                        ? "var(--warning)"
                        : "var(--accent)",
                }}
              />
            </div>
          )}

          {/* TYPING */}
          {stage === "typing" && (
            <div className="animate-slide-up">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTypedSubmit();
                }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder="Type your answer..."
                  autoFocus
                  className="w-full p-3.5 bg-[var(--background)] border-2 border-[var(--border)] rounded-xl text-[var(--foreground)] text-base outline-none focus:border-[var(--accent)] transition-colors placeholder:text-[var(--border)]"
                />
                <button
                  type="submit"
                  disabled={!typedAnswer.trim()}
                  className="w-full mt-3 p-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                >
                  Submit Answer
                </button>
              </form>
            </div>
          )}

          {/* MC5 */}
          {stage === "mc5" && (
            <div className="space-y-2 animate-slide-up">
              {question.mc5Options.map((opt, i) => {
                const letter = String.fromCharCode(65 + i);
                const isSelected = selectedOption === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => !selectedOption && handleMC5Select(opt)}
                    disabled={!!selectedOption}
                    className={`w-full p-3.5 text-left rounded-xl border-2 transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--accent)]"
                    } disabled:cursor-default`}
                  >
                    <span className="text-[var(--accent)] font-bold mr-2.5">
                      {letter}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* MC3 */}
          {stage === "mc3" && (
            <div className="animate-slide-up">
              <div className="bg-[var(--background)] border border-[var(--warning)] rounded-xl p-3 mb-4 text-sm text-[var(--warning)]">
                {"\u{1F4A1}"} Hint: {question.hint}
              </div>
              <div className="space-y-2">
                {question.mc3Options.map((opt, i) => {
                  const letter = String.fromCharCode(65 + i);
                  const isSelected = selectedOption === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => !selectedOption && handleMC3Select(opt)}
                      disabled={!!selectedOption}
                      className={`w-full p-3.5 text-left rounded-xl border-2 transition-colors cursor-pointer ${
                        isSelected
                          ? "border-[var(--accent)] bg-[var(--accent)]/10"
                          : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--accent)]"
                      } disabled:cursor-default`}
                    >
                      <span className="text-[var(--accent)] font-bold mr-2.5">
                        {letter}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LEARNING CARD */}
          {stage === "learning" && feedback && (
            <div className="animate-slide-up">
              <div className="bg-[var(--background)] border border-[var(--success)] rounded-xl p-5">
                <div className="text-lg font-bold text-[var(--success)] mb-3">
                  {feedback.correctAnswer}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{"\u{1F4D6}"}</span>
                  <span className="text-sm font-semibold text-[var(--success)]">
                    Did you know?
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  {question.lesson}
                </p>
              </div>
              <div className="flex justify-between mt-4 text-sm text-[var(--muted)]">
                <span>
                  Question {currentIndex + 1} of {totalQuestions}
                </span>
                <span className="text-[var(--success)]">
                  +{feedback.points} point{feedback.points !== 1 ? "s" : ""} (
                  {feedback.stage === "typed"
                    ? "typed"
                    : feedback.stage === "mc5"
                      ? "MC5"
                      : feedback.stage === "mc3"
                        ? "MC3"
                        : "revealed"}
                  )
                </span>
              </div>
              <button
                onClick={handleNextQuestion}
                className="w-full mt-4 p-3 border-2 border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white rounded-xl font-semibold transition-colors cursor-pointer"
              >
                {currentIndex + 1 < totalQuestions
                  ? "Next Question \u2192"
                  : "See Results \u2192"}
              </button>
            </div>
          )}

          {/* Stage dots */}
          {(
            <div className="flex justify-center gap-1.5 mt-5">
              {stageDots.map((s) => (
                <div
                  key={s}
                  className={`w-2 h-2 rounded-full transition-colors ${getDotClass(s)}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
