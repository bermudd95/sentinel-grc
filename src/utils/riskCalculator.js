/**
 * SentinelGRC risk scoring helper.
 * Teaching 5x5 matrix: score = impact * likelihood.
 */

export const SEVERITY_LEVELS = {
  CRITICAL: { label: "Critical", color: "#ef4444", minScore: 16 },
  HIGH: { label: "High", color: "#f97316", minScore: 10 },
  MEDIUM: { label: "Medium", color: "#eab308", minScore: 5 },
  LOW: { label: "Low", color: "#3b82f6", minScore: 1 },
};

export const calculateRiskScore = (impact, likelihood) => {
  const imp = Math.min(5, Math.max(1, parseInt(impact, 10) || 1));
  const like = Math.min(5, Math.max(1, parseInt(likelihood, 10) || 1));
  const score = imp * like;

  let severity = SEVERITY_LEVELS.LOW;
  if (score >= SEVERITY_LEVELS.CRITICAL.minScore) severity = SEVERITY_LEVELS.CRITICAL;
  else if (score >= SEVERITY_LEVELS.HIGH.minScore) severity = SEVERITY_LEVELS.HIGH;
  else if (score >= SEVERITY_LEVELS.MEDIUM.minScore) severity = SEVERITY_LEVELS.MEDIUM;

  return {
    score,
    severityLabel: severity.label,
    severityKey: Object.keys(SEVERITY_LEVELS).find((k) => SEVERITY_LEVELS[k] === severity),
    color: severity.color,
  };
};
