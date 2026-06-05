import { ReadingEvaluation, ReadingLevel } from '../models/types';

// --- Text normalization helpers -------------------------------------------

export function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// Longest Common Subsequence between original and spoken word arrays.
// Returns the set of original-word indices that were matched, in order.
// This tolerates omissions (skipped words) and insertions (extra words),
// which is the realistic behaviour of read-aloud speech recognition.
function lcsMatchedOriginalIndices(original: string[], spoken: string[]): Set<number> {
  const n = original.length;
  const m = spoken.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (original[i - 1] === spoken[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to recover matched original indices.
  const matched = new Set<number>();
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (original[i - 1] === spoken[j - 1]) {
      matched.add(i - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  return matched;
}

function recommendLevel(current: ReadingLevel, accuracy: number): ReadingLevel {
  const order: ReadingLevel[] = ['beginner', 'intermediate', 'advanced'];
  const idx = order.indexOf(current);
  if (accuracy >= 90 && idx < order.length - 1) return order[idx + 1];
  if (accuracy < 60 && idx > 0) return order[idx - 1];
  return current;
}

function buildFeedback(accuracy: number, wpm: number, missed: number): string {
  const parts: string[] = [];
  if (accuracy >= 95) parts.push('Outstanding accuracy \u2014 you read almost every word correctly!');
  else if (accuracy >= 80) parts.push('Great job! Your reading accuracy is strong.');
  else if (accuracy >= 60) parts.push('Good effort. A few words tripped you up \u2014 keep practicing.');
  else parts.push('Keep going! Try reading more slowly and clearly.');

  if (wpm >= 150) parts.push('Your pace is very fast; make sure you stay clear.');
  else if (wpm >= 90) parts.push('Your reading speed is right on target.');
  else if (wpm > 0) parts.push('Try to build up your reading speed gradually.');

  if (missed > 0) {
    parts.push(`Review the ${missed} word${missed === 1 ? '' : 's'} highlighted below.`);
  }
  return parts.join(' ');
}

function buildRecommendation(current: ReadingLevel, next: ReadingLevel, accuracy: number): string {
  if (next !== current && accuracy >= 90) {
    return `You're ready to level up! Try an ${next} reading next.`;
  }
  if (next !== current && accuracy < 60) {
    return `Let's reinforce the basics with a ${next} reading before moving on.`;
  }
  return `Stay at the ${current} level and practice once more to build confidence.`;
}

export interface EvaluateArgs {
  originalText: string;
  spokenText: string;
  durationSec: number;
  level: ReadingLevel;
}

// The full AI Reading Engine pipeline: Speech-to-Text comparison,
// pronunciation/error detection, accuracy & WPM computation,
// feedback generation, and adaptive recommendation.
export function evaluateReading({
  originalText,
  spokenText,
  durationSec,
  level,
}: EvaluateArgs): ReadingEvaluation {
  const original = normalize(originalText);
  const spoken = normalize(spokenText);
  const totalWords = original.length || 1;

  const matched = lcsMatchedOriginalIndices(original, spoken);
  const correctWords = matched.size;

  const mispronounced = original
    .map((w, idx) => (matched.has(idx) ? null : w))
    .filter((w): w is string => w !== null)
    // de-duplicate while preserving order
    .filter((w, idx, arr) => arr.indexOf(w) === idx)
    .slice(0, 12);

  const accuracy = Math.round((correctWords / totalWords) * 100);
  const minutes = Math.max(durationSec, 1) / 60;
  // WPM is based on how many words the reader actually produced.
  const wpm = Math.round((spoken.length || correctWords) / minutes);

  const nextLevel = recommendLevel(level, accuracy);

  return {
    accuracy,
    wpm,
    correctWords,
    totalWords,
    mispronounced,
    durationSec: Math.round(durationSec),
    feedback: buildFeedback(accuracy, wpm, original.length - correctWords),
    recommendation: buildRecommendation(level, nextLevel, accuracy),
    level: nextLevel,
  };
}
