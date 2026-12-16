/**
 * Fast Prefix + Bounded Levenshtein Fuzzy Search (max edit distance <= 2).
 * Deterministic scoring:
 *   Exact Match:      100
 *   Prefix Match:      80
 *   Substring Match:   60
 *   Fuzzy Typo Match:  40 - distance * 10 (distance 1 => 30, distance 2 => 20)
 */

export const MAX_FUZZY_DISTANCE = 2;

/**
 * Computes bounded Levenshtein edit distance between two lowercase strings,
 * short-circuiting immediately when length delta or minimum row cost exceeds `maxDist`.
 */
export function boundedLevenshtein(
  aRaw: string,
  bRaw: string,
  maxDist = MAX_FUZZY_DISTANCE
): number {
  const a = aRaw.toLowerCase();
  const b = bRaw.toLowerCase();
  const n = a.length;
  const m = b.length;

  if (a === b) return 0;
  if (Math.abs(n - m) > maxDist) return maxDist + 1;
  if (n === 0) return m;
  if (m === 0) return n;

  let prev = new Array<number>(m + 1);
  let curr = new Array<number>(m + 1);
  for (let j = 0; j <= m; j++) prev[j] = j;

  for (let i = 1; i <= n; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);

    for (let j = 1; j <= m; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }

    if (rowMin > maxDist) {
      return maxDist + 1;
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[m];
}

/**
 * Scores a single candidate string against a query using exact, prefix,
 * substring, and token/prefix bounded fuzzy edit distance.
 */
export function scoreFuzzyText(queryRaw: string, candidateRaw: string): number {
  const q = queryRaw.trim().toLowerCase();
  const cand = candidateRaw.trim().toLowerCase();
  if (!q || !cand) return 0;

  if (cand === q) return 100;
  if (cand.startsWith(q)) return 80;

  const words = cand.split(/[\s,()/-]+/).filter(Boolean);
  for (const w of words) {
    if (w === q) return 90;
    if (w.startsWith(q)) return 75;
  }

  if (cand.includes(q)) return 60;

  // Bounded typo matching for queries >= 3 chars (handles "silguri", "potao", "mustrd", "patn")
  if (q.length >= 3) {
    let bestScore = 0;
    const targets = [cand, ...words];

    for (const target of targets) {
      const dFull = boundedLevenshtein(q, target, MAX_FUZZY_DISTANCE);
      if (dFull <= MAX_FUZZY_DISTANCE) {
        const s = 40 - dFull * 10;
        if (s > bestScore) bestScore = s;
      }

      // Also compare against target prefix of length q.length (±1) for partial typos like "patn" vs "patna"
      if (target.length > q.length + 1) {
        const sliced = target.slice(0, q.length + 1);
        const dPrefix = boundedLevenshtein(q, sliced, 1);
        if (dPrefix <= 1) {
          const s = 40 - dPrefix * 10;
          if (s > bestScore) bestScore = s;
        }
      }
    }

    return bestScore;
  }

  return 0;
}

/**
 * Prefix-indexed + fuzzy ranking over any item array.
 * Returns matching items sorted deterministically by descending score.
 */
export function rankFuzzyItems<T>(
  items: readonly T[],
  query: string,
  getTerms: (item: T) => string[],
  limit = 10
): Array<{ item: T; score: number }> {
  const q = query.trim().toLowerCase();
  if (!q) {
    return items.slice(0, limit).map((item) => ({ item, score: 50 }));
  }

  // Fast 2-char prefix bucket pre-index when query >= 2 chars (with fallback scan for fuzzy first-char typos)
  const qPrefix2 = q.slice(0, 2);
  const scored: Array<{ item: T; score: number }> = [];

  for (const item of items) {
    const terms = getTerms(item);
    let best = 0;

    // Fast path check on prefix bucket first
    for (let i = 0; i < terms.length; i++) {
      const term = terms[i];
      if (!term) continue;
      if (term.toLowerCase().startsWith(qPrefix2)) {
        const s = scoreFuzzyText(q, term);
        const weighted = i === 0 ? s : Math.max(0, s - 4);
        if (weighted > best) best = weighted;
      }
    }

    if (best < 60) {
      for (let i = 0; i < terms.length; i++) {
        const term = terms[i];
        if (!term) continue;
        const s = scoreFuzzyText(q, term);
        const weighted = i === 0 ? s : Math.max(0, s - 4);
        if (weighted > best) best = weighted;
      }
    }

    if (best > 0) {
      scored.push({ item, score: best });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
