import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/contexts/LanguageContext";

interface MatchProgressBarProps {
  hasPlayerVote: boolean;
  hasGoalVote: boolean;
  hasPrediction: boolean;
  predictionData?: {
    halftimeScoreHome: number | null;
    halftimeScoreAway: number | null;
    finalScoreHome: number | null;
    finalScoreAway: number | null;
    firstGoalMinute: number | null;
    firstGoalScorer: string | null;
    firstScoringTeam: string | null;
    totalGoalsFirstHalf: number | null;
    totalGoalsSecondHalf: number | null;
    totalGoalsMatch: number | null;
  };
}

export default function MatchProgressBar({ 
  hasPlayerVote, 
  hasGoalVote, 
  hasPrediction,
  predictionData
}: MatchProgressBarProps) {
  const { t } = useLanguage();

  const predictionItems = [
    {
      label: t("predictions.halftimeScore") || "Halftime Score",
      completed: predictionData?.halftimeScoreHome != null && predictionData?.halftimeScoreAway != null
    },
    {
      label: t("predictions.finalScore") || "Final Score",
      completed: predictionData?.finalScoreHome != null && predictionData?.finalScoreAway != null
    },
    {
      label: t("predictions.firstGoalMinute") || "First Goal Minute",
      completed: predictionData?.firstGoalMinute != null
    },
    {
      label: t("predictions.firstGoalScorer") || "First Goal Scorer",
      completed: predictionData?.firstGoalScorer != null
    },
    {
      label: "Total Goals First Half",
      completed: predictionData?.totalGoalsFirstHalf != null
    },
    {
      label: "Total Goals Second Half",
      completed: predictionData?.totalGoalsSecondHalf != null
    },
    {
      label: "Total Goals Match",
      completed: predictionData?.totalGoalsMatch != null
    }
  ];

  const voteItems = [
    {
      label: t("vote.playerVote") || "Player Vote",
      completed: hasPlayerVote
    },
    {
      label: t("vote.goalVote") || "Goal of the Match",
      completed: hasGoalVote
    }
  ];

  const completedPredictions = predictionItems.filter(item => item.completed).length;
  const completedVotes = voteItems.filter(item => item.completed).length;
  const totalItems = predictionItems.length + voteItems.length;
  const completedItems = completedPredictions + completedVotes;
  const progressPercentage = (completedItems / totalItems) * 100;

  return (
    <Card data-testid="card-progress">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>{t("progress.title") || "Your Progress"}</span>
          <span className="text-sm font-normal text-muted-foreground">
            {completedItems}/{totalItems}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Progress value={progressPercentage} className="h-2" data-testid="progress-bar" />
        </div>

        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-semibold mb-2">{t("progress.predictions") || "Predictions"}</h4>
            <div className="space-y-1.5">
              {predictionItems.map((item, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-2 text-sm"
                  data-testid={`prediction-item-${index}`}
                >
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className={item.completed ? "text-foreground" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-2">{t("progress.votes") || "Votes"}</h4>
            <div className="space-y-1.5">
              {voteItems.map((item, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-2 text-sm"
                  data-testid={`vote-item-${index}`}
                >
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className={item.completed ? "text-foreground" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
