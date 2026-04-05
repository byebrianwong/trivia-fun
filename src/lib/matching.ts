/**
 * Fuzzy matching for typed trivia answers.
 * Follows the normalization pipeline from the design doc.
 */

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[m][n];
}

function normalize(text: string): string {
  let s = text;
  // Step 0: Strip Jeopardy answer prefixes
  s = s.replace(
    /^(who is|what is|where is|what are|who are|who was|what was|where was|who were|what were)\s+/i,
    ""
  );
  // Step 1: Lowercase
  s = s.toLowerCase();
  // Step 2: Strip leading articles
  s = s.replace(/^(the|a|an)\s+/i, "");
  // Step 3: Strip punctuation
  s = s.replace(/[.,\-'"""!?;:()]/g, "");
  // Step 4: Trim whitespace and collapse internal spaces
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

function tokenMatch(a: string, b: string): boolean {
  return a === b || levenshtein(a, b) <= 1;
}

export function checkAnswer(userInput: string, correctAnswer: string): boolean {
  const normalizedInput = normalize(userInput);
  const normalizedAnswer = normalize(correctAnswer);

  if (!normalizedInput || !normalizedAnswer) return false;

  // Exact match after normalization
  if (normalizedInput === normalizedAnswer) return true;

  const inputTokens = normalizedInput.split(" ");
  const answerTokens = normalizedAnswer.split(" ");

  // Single-word answers: exact match or Levenshtein <= 1
  if (answerTokens.length === 1) {
    return levenshtein(normalizedInput, normalizedAnswer) <= 1;
  }

  // Multi-word: 80%+ of answer tokens must match
  let matchCount = 0;
  const usedInputTokens = new Set<number>();

  for (const answerToken of answerTokens) {
    for (let i = 0; i < inputTokens.length; i++) {
      if (!usedInputTokens.has(i) && tokenMatch(inputTokens[i], answerToken)) {
        matchCount++;
        usedInputTokens.add(i);
        break;
      }
    }
  }

  return matchCount / answerTokens.length >= 0.8;
}
