import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, TrendingUp, Target, LogIn, Lock } from "lucide-react";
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

  if (!user) {
    return (
      <Card data-testid="card-predictions">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Match Predictions
            {predictionStats && predictionStats.total > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                ({predictionStats.total} {predictionStats.total === 1 ? "prediction" : "predictions"})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-lg p-6 text-center space-y-3">
            <div className="flex justify-center">
              <Lock className="h-12 w-12 text-amber-500" />
            </div>
            <h3 className="font-semibold text-lg">Login Required</h3>
            <p className="text-sm text-muted-foreground">
              {matchStarted 
                ? "Login to view predictions and see how others predicted this match"
                : "Login to make your prediction for this match and compete on the leaderboard"}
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
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-predictions">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Match Predictions
          {predictionStats && predictionStats.total > 0 && (
            <span className="text-sm font-normal text-muted-foreground">
              ({predictionStats.total} {predictionStats.total === 1 ? "prediction" : "predictions"})
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent>
        {matchStarted ? (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-primary/10 to-blue-500/10 border border-primary/20 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Your Prediction
              </h3>
              
              <div className="space-y-2 text-sm">
                {userPrediction && userPrediction.halftimeScoreHome !== null && userPrediction.halftimeScoreAway !== null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Halftime Score:</span>
                    <span className="font-medium">{userPrediction.halftimeScoreHome} - {userPrediction.halftimeScoreAway}</span>
                  </div>
                )}
                
                {userPrediction && userPrediction.finalScoreHome !== null && userPrediction.finalScoreAway !== null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Final Score:</span>
                    <span className="font-medium">{userPrediction.finalScoreHome} - {userPrediction.finalScoreAway}</span>
                  </div>
                )}
                
                {userPrediction?.firstGoalMinute && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">First Goal Minute:</span>
                    <span className="font-medium">{userPrediction.firstGoalMinute}'</span>
                  </div>
                )}
                
                {userPrediction?.firstGoalScorer && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">First Scorer:</span>
                    <span className="font-medium">{userPrediction.firstGoalScorer}</span>
                  </div>
                )}
                
                {userPrediction?.firstScoringTeam && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">First Scoring Team:</span>
                    <span className="font-medium">{userPrediction.firstScoringTeam === 'home' ? match.homeTeam : match.awayTeam}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-sm text-muted-foreground text-center">
              Predictions are locked once the match starts. Good luck!
            </div>
          </div>
        ) : (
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
        )}
      </CardContent>
    </Card>
  );
}
