/**
 * Teaching 5×5 Impact × Likelihood score helper (portfolio / lab use).
 * Not an actuarial or enterprise risk model.
 */

export const SEVERITY_LEVELS = {
  CRITICAL: { label: "Critical", color: "#ef4444", minScore: 16 },
  HIGH: { label: "High", color: "#f97316", minScore: 10 },
  MEDIUM: { label: "Medium", color: "#eab308", minScore: 5 },
  LOW: { label: "Low", color: "#3b82f6", minScore: 1 },
};

export function clampFactor(n) {
  const v = parseInt(n, 10);
  if (Number.isNaN(v)) return 1;
  return Math.min(5, Math.max(1, v));
}

export function calculateRiskScore(impact, likelihood) {
  const imp = clampFactor(impact);
  const like = clampFactor(likelihood);
  const score = imp * like;

  let severityKey = "LOW";
  if (score >= SEVERITY_LEVELS.CRITICAL.minScore) severityKey = "CRITICAL";
  else if (score >= SEVERITY_LEVELS.HIGH.minScore) severityKey = "HIGH";
  else if (score >= SEVERITY_LEVELS.MEDIUM.minScore) severityKey = "MEDIUM";

  const severity = SEVERITY_LEVELS[severityKey];
  return {
    score,
    impact: imp,
    likelihood: like,
    severityKey,
    severityLabel: severity.label,
    color: severity.color,
  };
}
