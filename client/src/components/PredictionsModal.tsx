import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Loader2, LogIn, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Match, Player, Prediction } from "@shared/schema";

interface PredictionsModalProps {
  open: boolean;
  onClose: () => void;
  match: Match;
  players: Player[];
  user: any;
}

export default function PredictionsModal({
  open,
  onClose,
  match,
  players,
  user,
}: PredictionsModalProps) {
  const { toast } = useToast();
  const [halftimeScoreHome, setHalftimeScoreHome] = useState("");
  const [halftimeScoreAway, setHalftimeScoreAway] = useState("");
  const [finalScoreHome, setFinalScoreHome] = useState("");
  const [finalScoreAway, setFinalScoreAway] = useState("");
  const [firstGoalMinute, setFirstGoalMinute] = useState("");
  const [firstGoalScorer, setFirstGoalScorer] = useState("");
  const [firstScoringTeam, setFirstScoringTeam] = useState("");
  const [totalGoalsFirstHalf, setTotalGoalsFirstHalf] = useState("");
  const [totalGoalsSecondHalf, setTotalGoalsSecondHalf] = useState("");
  const [totalGoalsMatch, setTotalGoalsMatch] = useState("");

  const matchStartTime = match.matchDateTime ? new Date(match.matchDateTime) : null;
  const matchStarted = matchStartTime ? new Date() >= matchStartTime : false;
  const predictionWindowOpen = matchStartTime ? new Date() >= new Date(matchStartTime.getTime() - 7 * 24 * 60 * 60 * 1000) : false;

  // Fetch user's existing prediction
  const { data: userPrediction } = useQuery<Prediction | null>({
    queryKey: ["/api/matches", match.id, "predictions"],
    enabled: !!user && open,
    staleTime: 0,
    gcTime: 0,
  });

  // Load existing prediction into form
  useEffect(() => {
    if (userPrediction) {
      setHalftimeScoreHome(userPrediction.halftimeScoreHome?.toString() || "");
      setHalftimeScoreAway(userPrediction.halftimeScoreAway?.toString() || "");
      setFinalScoreHome(userPrediction.finalScoreHome?.toString() || "");
      setFinalScoreAway(userPrediction.finalScoreAway?.toString() || "");
      setFirstGoalMinute(userPrediction.firstGoalMinute?.toString() || "");
      setFirstGoalScorer(userPrediction.firstGoalScorer || "");
      setFirstScoringTeam(userPrediction.firstScoringTeam || "");
      setTotalGoalsFirstHalf(userPrediction.totalGoalsFirstHalf?.toString() || "");
      setTotalGoalsSecondHalf(userPrediction.totalGoalsSecondHalf?.toString() || "");
      setTotalGoalsMatch(userPrediction.totalGoalsMatch?.toString() || "");
    }
  }, [userPrediction]);

  const savePredictionMutation = useMutation({
    mutationFn: async (predictionData: any) => {
      return apiRequest("POST", `/api/matches/${match.id}/predictions`, predictionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", match.id, "predictions"] });
      toast({
        title: "Prediction Saved",
        description: "Your prediction has been saved successfully!",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save prediction",
      });
    },
  });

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
      totalGoalsFirstHalf: totalGoalsFirstHalf ? parseInt(totalGoalsFirstHalf) : null,
      totalGoalsSecondHalf: totalGoalsSecondHalf ? parseInt(totalGoalsSecondHalf) : null,
      totalGoalsMatch: totalGoalsMatch ? parseInt(totalGoalsMatch) : null,
    };

    savePredictionMutation.mutate(predictionData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle data-testid="text-predictions-title">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Match Predictions
            </div>
          </DialogTitle>
          <DialogDescription data-testid="text-predictions-description">
            Predict the match outcome and compete on the leaderboard
          </DialogDescription>
        </DialogHeader>

        {!user ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="bg-primary/10 border-primary/20 border rounded-lg p-6 max-w-md">
              <div className="flex justify-center mb-4">
                <Lock className="h-16 w-16 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-primary">
                Login to Predict
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Login to make your prediction and compete on the leaderboard
              </p>
              <Button 
                variant="default" 
                className="gap-2"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-login-predictions-modal"
              >
                <LogIn className="h-4 w-4" />
                Login to Predict
              </Button>
            </div>
          </div>
        ) : matchStarted ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="bg-destructive/10 border-destructive/20 border rounded-lg p-6 max-w-md">
              <h3 className="text-lg font-semibold mb-2 text-destructive">
                Predictions Closed
              </h3>
              <p className="text-sm text-muted-foreground">
                Predictions are locked once the match starts. Good luck!
              </p>
            </div>
          </div>
        ) : !predictionWindowOpen ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="bg-blue-500/10 border-blue-500/20 border rounded-lg p-6 max-w-md">
              <h3 className="text-lg font-semibold mb-2 text-blue-600 dark:text-blue-400">
                Predictions Not Yet Open
              </h3>
              <p className="text-sm text-muted-foreground">
                Predictions will open 1 week before the match starts.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 flex-1 overflow-y-auto">
            <div className="space-y-3 pl-1 pr-4">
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

              <div>
                <Label htmlFor="total-goals-first-half" className="text-xs">Total Goals First Half</Label>
                <Input
                  id="total-goals-first-half"
                  type="number"
                  min="0"
                  max="50"
                  value={totalGoalsFirstHalf}
                  onChange={(e) => setTotalGoalsFirstHalf(e.target.value)}
                  placeholder="e.g., 2"
                  data-testid="input-total-goals-first-half"
                />
              </div>

              <div>
                <Label htmlFor="total-goals-second-half" className="text-xs">Total Goals Second Half</Label>
                <Input
                  id="total-goals-second-half"
                  type="number"
                  min="0"
                  max="50"
                  value={totalGoalsSecondHalf}
                  onChange={(e) => setTotalGoalsSecondHalf(e.target.value)}
                  placeholder="e.g., 3"
                  data-testid="input-total-goals-second-half"
                />
              </div>

              <div>
                <Label htmlFor="total-goals-match" className="text-xs">Total Goals Match</Label>
                <Input
                  id="total-goals-match"
                  type="number"
                  min="0"
                  max="99"
                  value={totalGoalsMatch}
                  onChange={(e) => setTotalGoalsMatch(e.target.value)}
                  placeholder="e.g., 5"
                  data-testid="input-total-goals-match"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-prediction">
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1" 
                disabled={savePredictionMutation.isPending}
                data-testid="button-submit-prediction"
              >
                {savePredictionMutation.isPending ? "Saving..." : userPrediction ? "Update Prediction" : "Save Prediction"}
              </Button>
            </div>

            <div className="text-xs text-muted-foreground text-center">
              You can update your predictions until the match starts
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
