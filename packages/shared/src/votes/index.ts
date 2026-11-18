/**
 * Pure vote-budget helpers (M5 follow-up): they take the caller's numeric vote
 * usage for the product, already aggregated DB-side by `SUM(BugVote.count)`.
 */

/** The user's remaining budget; never negative. */
export function remainingBudget(used: number, budget: number): number {
  return Math.max(budget - used, 0);
}

/** True when `count` would push the user past the budget. */
export function exceedsBudget(used: number, count: number, budget: number): boolean {
  return used + count > budget;
}

/** True when `count` fits the budget; a zero budget disables casting. */
export function canCast(used: number, count: number, budget: number): boolean {
  return count > 0 && budget > 0 && !exceedsBudget(used, count, budget);
}

/** True when `total` reaches the threshold; a zero threshold disables promotion. */
export function shouldAutoConfirm(total: number, threshold: number): boolean {
  return threshold > 0 && total >= threshold;
}
