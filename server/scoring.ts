import type { Prediction, TimelineEvent, Match } from "@shared/schema";

export interface ScoringResult {
  halftimePoints: number;
  finalPoints: number;
  firstGoalMinutePoints: number;
  firstGoalScorerPoints: number;
  totalPoints: number;
}

export function calculatePredictionScore(
  prediction: Prediction,
  match: Match,
  timelineEvents: TimelineEvent[]
): ScoringResult {
  let halftimePoints = 0;
  let finalPoints = 0;
  let firstGoalMinutePoints = 0;
  let firstGoalScorerPoints = 0;

  const actualHalftimeHome = match.halftimeHomeScore ?? 0;
  const actualHalftimeAway = match.halftimeAwayScore ?? 0;
  const actualFinalHome = match.homeScore || 0;
  const actualFinalAway = match.awayScore || 0;

  if (
    prediction.halftimeScoreHome !== null &&
    prediction.halftimeScoreAway !== null
  ) {
    if (
      prediction.halftimeScoreHome === actualHalftimeHome &&
      prediction.halftimeScoreAway === actualHalftimeAway
    ) {
      halftimePoints = 10;
    } else {
      const predictedWinner =
        prediction.halftimeScoreHome > prediction.halftimeScoreAway
          ? "home"
          : prediction.halftimeScoreHome < prediction.halftimeScoreAway
          ? "away"
          : "draw";
      const actualWinner =
        actualHalftimeHome > actualHalftimeAway
          ? "home"
          : actualHalftimeHome < actualHalftimeAway
          ? "away"
          : "draw";
      if (predictedWinner === actualWinner) {
        halftimePoints = 5;
      }
    }
  }

  if (
    prediction.finalScoreHome !== null &&
    prediction.finalScoreAway !== null
  ) {
    if (
      prediction.finalScoreHome === actualFinalHome &&
      prediction.finalScoreAway === actualFinalAway
    ) {
      finalPoints = 20;
    } else {
      const predictedWinner =
        prediction.finalScoreHome > prediction.finalScoreAway
          ? "home"
          : prediction.finalScoreHome < prediction.finalScoreAway
          ? "away"
          : "draw";
      const actualWinner =
        actualFinalHome > actualFinalAway
          ? "home"
          : actualFinalHome < actualFinalAway
          ? "away"
          : "draw";
      if (predictedWinner === actualWinner) {
        finalPoints = 10;
      }
    }
  }

  const firstGoal = timelineEvents
    .filter((e) => e.type === "goal")
    .sort((a, b) => (a.minute || 0) - (b.minute || 0))[0];

  if (firstGoal && prediction.firstGoalMinute !== null) {
    const actualMinute = firstGoal.minute || 0;
    const predictedMinute = prediction.firstGoalMinute;
    const diff = Math.abs(predictedMinute - actualMinute);

    if (diff === 0) {
      firstGoalMinutePoints = 15;
    } else if (diff <= 2) {
      firstGoalMinutePoints = 10;
    } else if (diff <= 5) {
      firstGoalMinutePoints = 5;
    }
  }

  if (
    firstGoal &&
    prediction.firstGoalScorer &&
    firstGoal.playerName === prediction.firstGoalScorer
  ) {
    firstGoalScorerPoints = 15;
  }

  const totalPoints =
    halftimePoints +
    finalPoints +
    firstGoalMinutePoints +
    firstGoalScorerPoints;

  return {
    halftimePoints,
    finalPoints,
    firstGoalMinutePoints,
    firstGoalScorerPoints,
    totalPoints,
  };
}

export function calculateVotePoints(
  userVotedPlayerId: string,
  winningPlayerId: string
): number {
  return userVotedPlayerId === winningPlayerId ? 10 : 0;
}

export function hasCompletedAllEvents(participant: {
  completedHalftimePrediction: number;
  completedFinalPrediction: number;
  completedFirstGoalMinute: number;
  completedFirstGoalScorer: number;
  completedBestPlayerVote: number;
  completedBestGoalVote: number;
}): boolean {
  return (
    participant.completedHalftimePrediction === 1 &&
    participant.completedFinalPrediction === 1 &&
    participant.completedFirstGoalMinute === 1 &&
    participant.completedFirstGoalScorer === 1 &&
    participant.completedBestPlayerVote === 1 &&
    participant.completedBestGoalVote === 1
  );
}
