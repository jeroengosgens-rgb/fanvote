import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { Trophy, TrendingUp, Target, LogIn, Lock, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Match, Player, Prediction } from "@shared/schema";

interface PredictionsCardProps {
  match: Match;
  players: Player[];
  user?: { id: string; role: string } | null;
}

export default function PredictionsCard({ match, players, user }: PredictionsCardProps) {
  const { toast } = useToast();
  const [halftimeScoreHome, setHalftimeScoreHome] = useState<string>("");
  const [halftimeScoreAway, setHalftimeScoreAway] = useState<string>("");
  const [finalScoreHome, setFinalScoreHome] = useState<string>("");
  const [finalScoreAway, setFinalScoreAway] = useState<string>("");
  const [firstGoalMinute, setFirstGoalMinute] = useState<string>("");
  const [firstGoalScorer, setFirstGoalScorer] = useState<string>("");
  const [firstScoringTeam, setFirstScoringTeam] = useState<string>("");

  const { data: userPrediction, isLoading: predictionLoading } = useQuery<Prediction | null>({
    queryKey: ["/api/matches", match.id, "prediction"],
    enabled: !!user,
  });

  const { data: predictionStats } = useQuery<{ total: number; predictions: Prediction[] }>({
    queryKey: ["/api/matches", match.id, "predictions/stats"],
  });

  const savePredictionMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", `/api/matches/${match.id}/prediction`, data);
    },
    onSuccess: () => {
      toast({
        title: "Prediction Saved!",
        description: "Your prediction has been recorded successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/matches", match.id, "prediction"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matches", match.id, "predictions/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to save prediction",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (userPrediction) {
      setHalftimeScoreHome(userPrediction.halftimeScoreHome?.toString() || "");
      setHalftimeScoreAway(userPrediction.halftimeScoreAway?.toString() || "");
      setFinalScoreHome(userPrediction.finalScoreHome?.toString() || "");
      setFinalScoreAway(userPrediction.finalScoreAway?.toString() || "");
      setFirstGoalMinute(userPrediction.firstGoalMinute?.toString() || "");
      setFirstGoalScorer(userPrediction.firstGoalScorer || "");
      setFirstScoringTeam(userPrediction.firstScoringTeam || "");
    }
  }, [userPrediction]);

  if (!match.matchDateTime) return null;

  const now = new Date();
  const matchStart = new Date(match.matchDateTime);
  const oneWeekBefore = new Date(matchStart.getTime() - 7 * 24 * 60 * 60 * 1000);

  const predictionsOpen = now >= oneWeekBefore && now < matchStart;
  const matchStarted = now >= matchStart;

  if (!predictionsOpen && !matchStarted) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const predictionData = {
      halftimeScoreHome: halftimeScoreHome ? parseInt(halftimeScoreHome) : null,
      halftimeScoreAway: halftimeScoreAway ? parseInt(halftimeScoreAway) : null,
      finalScoreHome: finalScoreHome ? parseInt(finalScoreHome) : null,
      finalScoreAway: finalScoreAway ? parseInt(finalScoreAway) : null,
      firstGoalMinute: firstGoalMinute ? parseInt(firstGoalMinute) : null,
      firstGoalScorer: firstGoalScorer || null,
      firstScoringTeam: firstScoringTeam || null,
    };

    savePredictionMutation.mutate(predictionData);
  };

  if (matchStarted && !userPrediction && user) {
    return null;
  }

  // Calculate aggregate stats from all predictions
  const aggregateStats = predictionStats && predictionStats.predictions.length > 0 ? {
    avgHalftimeHome: Math.round(predictionStats.predictions.filter(p => p.halftimeScoreHome !== null).reduce((sum, p) => sum + (p.halftimeScoreHome || 0), 0) / predictionStats.predictions.filter(p => p.halftimeScoreHome !== null).length * 10) / 10,
    avgHalftimeAway: Math.round(predictionStats.predictions.filter(p => p.halftimeScoreAway !== null).reduce((sum, p) => sum + (p.halftimeScoreAway || 0), 0) / predictionStats.predictions.filter(p => p.halftimeScoreAway !== null).length * 10) / 10,
    avgFinalHome: Math.round(predictionStats.predictions.filter(p => p.finalScoreHome !== null).reduce((sum, p) => sum + (p.finalScoreHome || 0), 0) / predictionStats.predictions.filter(p => p.finalScoreHome !== null).length * 10) / 10,
    avgFinalAway: Math.round(predictionStats.predictions.filter(p => p.finalScoreAway !== null).reduce((sum, p) => sum + (p.finalScoreAway || 0), 0) / predictionStats.predictions.filter(p => p.finalScoreAway !== null).length * 10) / 10,
    popularScorer: predictionStats.predictions.filter(p => p.firstGoalScorer).reduce((acc, p) => {
      const scorer = p.firstGoalScorer!;
      acc[scorer] = (acc[scorer] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    popularTeam: predictionStats.predictions.filter(p => p.firstScoringTeam).reduce((acc, p) => {
      const team = p.firstScoringTeam!;
      acc[team] = (acc[team] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  } : null;

  const mostPopularScorer = aggregateStats ? Object.entries(aggregateStats.popularScorer).sort((a, b) => b[1] - a[1])[0]?.[0] : null;
  const mostPopularTeam = aggregateStats ? Object.entries(aggregateStats.popularTeam).sort((a, b) => b[1] - a[1])[0]?.[0] : null;

  return (
    <Collapsible data-testid="collapsible-predictions">
      <CollapsibleTrigger className="w-full" data-testid="toggle-predictions">
        <div className="flex items-center justify-between w-full p-4 bg-card border rounded-lg hover-elevate active-elevate-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Match Predictions</h2>
            {predictionStats && predictionStats.total > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                ({predictionStats.total})
              </span>
            )}
          </div>
          <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2">
        <div className="p-4 space-y-4">
          {/* Show aggregate stats if available */}
          {aggregateStats && predictionStats && predictionStats.total > 0 && (
            <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Community Predictions ({predictionStats.total} {predictionStats.total === 1 ? "prediction" : "predictions"})
              </h3>
              
              <div className="space-y-2 text-sm">
                {!isNaN(aggregateStats.avgHalftimeHome) && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Average Halftime:</span>
                    <span className="font-medium">{aggregateStats.avgHalftimeHome} - {aggregateStats.avgHalftimeAway}</span>
                  </div>
                )}
                
                {!isNaN(aggregateStats.avgFinalHome) && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Average Final Score:</span>
                    <span className="font-medium">{aggregateStats.avgFinalHome} - {aggregateStats.avgFinalAway}</span>
                  </div>
                )}
                
                {mostPopularScorer && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Most Predicted Scorer:</span>
                    <span className="font-medium">{mostPopularScorer}</span>
                  </div>
                )}
                
                {mostPopularTeam && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Most Predicted Team:</span>
                    <span className="font-medium">{mostPopularTeam === 'home' ? match.homeTeam : match.awayTeam}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Show user's own prediction if logged in and has predicted */}
          {user && userPrediction && (
            <div className="bg-gradient-to-r from-primary/10 to-blue-500/10 border border-primary/20 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Your Prediction
              </h3>
              
              <div className="space-y-2 text-sm">
                {userPrediction.halftimeScoreHome !== null && userPrediction.halftimeScoreAway !== null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Halftime Score:</span>
                    <span className="font-medium">{userPrediction.halftimeScoreHome} - {userPrediction.halftimeScoreAway}</span>
                  </div>
                )}
                
                {userPrediction.finalScoreHome !== null && userPrediction.finalScoreAway !== null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Final Score:</span>
                    <span className="font-medium">{userPrediction.finalScoreHome} - {userPrediction.finalScoreAway}</span>
                  </div>
                )}
                
                {userPrediction.firstGoalMinute && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">First Goal Minute:</span>
                    <span className="font-medium">{userPrediction.firstGoalMinute}'</span>
                  </div>
                )}
                
                {userPrediction.firstGoalScorer && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">First Scorer:</span>
                    <span className="font-medium">{userPrediction.firstGoalScorer}</span>
                  </div>
                )}
                
                {userPrediction.firstScoringTeam && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">First Scoring Team:</span>
                    <span className="font-medium">{userPrediction.firstScoringTeam === 'home' ? match.homeTeam : match.awayTeam}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Show form or login prompt based on match status and user auth */}
          {!matchStarted && (
            user ? (
              <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="halftime-home" className="text-xs">Halftime Score - {match.homeTeam}</Label>
                  <Input
                    id="halftime-home"
                    type="number"
                    min="0"
                    max="99"
                    value={halftimeScoreHome}
                    onChange={(e) => setHalftimeScoreHome(e.target.value)}
                    placeholder="0"
                    data-testid="input-halftime-home"
                  />
                </div>
                <div>
                  <Label htmlFor="halftime-away" className="text-xs">Halftime Score - {match.awayTeam}</Label>
                  <Input
                    id="halftime-away"
                    type="number"
                    min="0"
                    max="99"
                    value={halftimeScoreAway}
                    onChange={(e) => setHalftimeScoreAway(e.target.value)}
                    placeholder="0"
                    data-testid="input-halftime-away"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="final-home" className="text-xs">Final Score - {match.homeTeam}</Label>
                  <Input
                    id="final-home"
                    type="number"
                    min="0"
                    max="99"
                    value={finalScoreHome}
                    onChange={(e) => setFinalScoreHome(e.target.value)}
                    placeholder="0"
                    data-testid="input-final-home"
                  />
                </div>
                <div>
                  <Label htmlFor="final-away" className="text-xs">Final Score - {match.awayTeam}</Label>
                  <Input
                    id="final-away"
                    type="number"
                    min="0"
                    max="99"
                    value={finalScoreAway}
                    onChange={(e) => setFinalScoreAway(e.target.value)}
                    placeholder="0"
                    data-testid="input-final-away"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="first-goal-minute" className="text-xs">First Goal Minute</Label>
                <Input
                  id="first-goal-minute"
                  type="number"
                  min="1"
                  max="150"
                  value={firstGoalMinute}
                  onChange={(e) => setFirstGoalMinute(e.target.value)}
                  placeholder="e.g., 23"
                  data-testid="input-first-goal-minute"
                />
              </div>

              <div>
                <Label htmlFor="first-goal-scorer" className="text-xs">First Goal Scorer</Label>
                <Select value={firstGoalScorer} onValueChange={setFirstGoalScorer}>
                  <SelectTrigger id="first-goal-scorer" data-testid="select-first-scorer">
                    <SelectValue placeholder="Select player" />
                  </SelectTrigger>
                  <SelectContent>
                    {players.map((player) => (
                      <SelectItem key={player.id} value={player.name} data-testid={`option-scorer-${player.id}`}>
                        {player.name} ({player.team === 'home' ? match.homeTeam : match.awayTeam})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="first-scoring-team" className="text-xs">First Scoring Team</Label>
                <Select value={firstScoringTeam} onValueChange={setFirstScoringTeam}>
                  <SelectTrigger id="first-scoring-team" data-testid="select-first-team">
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home" data-testid="option-team-home">{match.homeTeam}</SelectItem>
                    <SelectItem value="away" data-testid="option-team-away">{match.awayTeam}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={savePredictionMutation.isPending}
                  data-testid="button-save-prediction"
                >
                  {savePredictionMutation.isPending ? "Saving..." : userPrediction ? "Update Prediction" : "Save Prediction"}
                </Button>

                <div className="text-xs text-muted-foreground text-center">
                  You can update your predictions until the match starts
                </div>
              </form>
            ) : (
              <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-lg p-6 text-center space-y-3">
                <div className="flex justify-center">
                  <Lock className="h-12 w-12 text-amber-500" />
                </div>
                <h3 className="font-semibold text-lg">Login to Predict</h3>
                <p className="text-sm text-muted-foreground">
                  Login to make your prediction and compete on the leaderboard
                </p>
                <Button 
                  variant="default" 
                  className="gap-2"
                  onClick={() => window.location.href = "/api/login"}
                  data-testid="button-login-predictions"
                >
                  <LogIn className="h-4 w-4" />
                  Login to Predict
                </Button>
              </div>
            )
          )}

          {matchStarted && (
            <div className="text-sm text-muted-foreground text-center">
              Predictions are locked once the match starts. {user ? "Good luck!" : "Login to see your prediction and compete!"}
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
