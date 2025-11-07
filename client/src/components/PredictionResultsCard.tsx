import { useQuery } from "@tanstack/react-query";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { Trophy, ChevronDown, Medal, Target, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Match } from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";

interface PredictionResult {
  userId: string;
  userName: string;
  userAvatar: string | null;
  halftimePoints: number;
  finalPoints: number;
  firstGoalMinutePoints: number;
  firstGoalScorerPoints: number;
  totalPoints: number;
  prediction: {
    halftimeScoreHome: number | null;
    halftimeScoreAway: number | null;
    finalScoreHome: number | null;
    finalScoreAway: number | null;
    firstGoalMinute: number | null;
    firstGoalScorer: string | null;
    firstScoringTeam: string | null;
  };
}

interface PredictionResultsCardProps {
  match: Match;
}

export default function PredictionResultsCard({ match }: PredictionResultsCardProps) {
  const { t } = useLanguage();

  const { data: results, isLoading } = useQuery<PredictionResult[]>({
    queryKey: ["/api/matches", match.id, "predictions/results"],
    enabled: true,
  });

  if (isLoading) {
    return (
      <Collapsible defaultOpen data-testid="collapsible-prediction-results">
        <CollapsibleTrigger className="w-full" data-testid="toggle-prediction-results">
          <div className="flex items-center justify-between w-full p-4 bg-card border rounded-lg hover-elevate active-elevate-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">{t("predictions.resultsTitle")}</h2>
            </div>
            <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="p-4 text-center text-muted-foreground">
            {t("common.loading")}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  if (!results || results.length === 0) {
    return (
      <Collapsible defaultOpen data-testid="collapsible-prediction-results">
        <CollapsibleTrigger className="w-full" data-testid="toggle-prediction-results">
          <div className="flex items-center justify-between w-full p-4 bg-card border rounded-lg hover-elevate active-elevate-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">{t("predictions.resultsTitle")}</h2>
            </div>
            <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="p-4 text-center text-muted-foreground">
            {t("predictions.noPredictions")}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="h-5 w-5 text-amber-500" data-testid="icon-first-place" />;
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" data-testid="icon-second-place" />;
    if (index === 2) return <Medal className="h-5 w-5 text-amber-700" data-testid="icon-third-place" />;
    return <span className="w-5 text-center font-semibold text-muted-foreground">{index + 1}</span>;
  };

  return (
    <Collapsible defaultOpen data-testid="collapsible-prediction-results">
      <CollapsibleTrigger className="w-full" data-testid="toggle-prediction-results">
        <div className="flex items-center justify-between w-full p-4 bg-card border rounded-lg hover-elevate active-elevate-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">{t("predictions.resultsTitle")}</h2>
            <span className="text-sm font-normal text-muted-foreground">
              ({results.length})
            </span>
          </div>
          <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 space-y-3 p-4">
          {results.map((result, index) => (
            <Card key={result.userId} className="p-4" data-testid={`prediction-result-${index}`}>
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center pt-1">
                  {getRankIcon(index)}
                </div>
                
                <div className="flex items-center gap-3 flex-1">
                  <Avatar className="h-10 w-10" data-testid={`avatar-${result.userId}`}>
                    {result.userAvatar && <AvatarImage src={result.userAvatar} alt={result.userName} />}
                    <AvatarFallback>{result.userName.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <p className="font-semibold" data-testid={`username-${index}`}>{result.userName}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {result.halftimePoints > 0 && (
                        <Badge variant="secondary" className="text-xs" data-testid={`halftime-badge-${index}`}>
                          <Target className="h-3 w-3 mr-1" />
                          {t("predictions.halftime")}: +{result.halftimePoints}
                        </Badge>
                      )}
                      {result.finalPoints > 0 && (
                        <Badge variant="secondary" className="text-xs" data-testid={`final-badge-${index}`}>
                          <Trophy className="h-3 w-3 mr-1" />
                          {t("predictions.finalScore")}: +{result.finalPoints}
                        </Badge>
                      )}
                      {result.firstGoalMinutePoints > 0 && (
                        <Badge variant="secondary" className="text-xs" data-testid={`minute-badge-${index}`}>
                          <Clock className="h-3 w-3 mr-1" />
                          {t("predictions.firstGoalMinute")}: +{result.firstGoalMinutePoints}
                        </Badge>
                      )}
                      {result.firstGoalScorerPoints > 0 && (
                        <Badge variant="secondary" className="text-xs" data-testid={`scorer-badge-${index}`}>
                          {t("predictions.firstGoalScorer")}: +{result.firstGoalScorerPoints}
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary" data-testid={`total-points-${index}`}>
                      {result.totalPoints}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t("predictions.points")}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
