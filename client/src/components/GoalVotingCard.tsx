import { useState } from "react";
import { Target, Trophy, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TimelineEvent } from "@shared/schema";

interface GoalVotingCardProps {
  matchId: string;
  matchDateTime: Date | null;
  compact?: boolean;
}

interface GoalRanking {
  event: TimelineEvent;
  votes: number;
}

export default function GoalVotingCard({ matchId, matchDateTime, compact = false }: GoalVotingCardProps) {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

  // Check if user is authenticated
  const { data: user } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/user"],
  });

  // Get or create persistent session ID
  const getSessionId = () => {
    let sessionId = localStorage.getItem('bestplayer-session-id');
    if (!sessionId) {
      sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      localStorage.setItem('bestplayer-session-id', sessionId);
    }
    return sessionId;
  };
  const sessionId = getSessionId();

  // Fetch goal events from timeline
  const { data: timelineEvents, isLoading: loadingTimeline } = useQuery<TimelineEvent[]>({
    queryKey: ["/api/matches", matchId, "timeline"],
    enabled: !!matchId,
  });

  // Fetch goal rankings
  const { data: goalRankings, isLoading: loadingRankings } = useQuery<GoalRanking[]>({
    queryKey: ["/api/matches", matchId, "goal-rankings"],
    enabled: !!matchId,
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const response = await fetch(`/api/matches/${matchId}/goal-vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          sessionId,
          eventId,
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit vote");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Vote Registered! 🎯",
        description: "Your vote for Goal of the Match has been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "goal-rankings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "goal-vote/status"] });
      setSelectedGoalId(null);
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Something went wrong with voting";
      toast({
        variant: "destructive",
        title: "Voting failed",
        description: errorMessage,
      });
    },
  });

  // Check voting status
  const checkVotingStatus = (): "not_started" | "open" | "closed" => {
    if (!matchDateTime) {
      return "open";
    }
    
    const now = new Date();
    const matchStart = new Date(matchDateTime);
    const matchEnd = new Date(matchStart.getTime() + 2 * 60 * 60 * 1000);
    const votingDeadline = new Date(matchEnd.getTime() + 1 * 60 * 60 * 1000);
    
    if (now < matchStart) {
      return "not_started";
    } else if (now < votingDeadline) {
      return "open";
    } else {
      return "closed";
    }
  };

  const votingStatus = checkVotingStatus();
  const votingOpen = votingStatus === "open";

  // Filter goal events
  const goalEvents = timelineEvents?.filter(event => event.type === 'goal') || [];

  // Don't show if no goals
  if (loadingTimeline || goalEvents.length === 0) {
    return null;
  }

  // Get winner if there are rankings
  const winner = goalRankings && goalRankings.length > 0 ? goalRankings[0] : null;

  // COMPACT MODE: Only show winner, no voting UI
  if (compact) {
    const displayGoal = winner ? winner.event : (goalEvents.length === 1 ? goalEvents[0] : null);
    
    if (!displayGoal) {
      return null;
    }

    return (
      <div>
        <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1">
          <Target className="h-3 w-3" />
          Goal of the Match
        </h4>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-amber-500 tabular-nums">
            {displayGoal.minute}'
          </span>
          <span className="font-medium" data-testid="text-goal-of-match">
            {displayGoal.playerName}
          </span>
        </div>
      </div>
    );
  }

  // If only 1 goal, show it as automatic winner
  if (goalEvents.length === 1) {
    const goal = goalEvents[0];
    return (
      <Card className="p-6" data-testid="card-goal-winner">
        <div className="flex items-center gap-3 mb-4">
          <Target className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold">Goal of the Match</h2>
        </div>
        <div className="bg-[#00A8E8] text-white rounded-lg p-6 overflow-hidden relative">
          <div className="flex items-center gap-6">
            <div className="bg-[#003566] rounded-lg p-6 flex-shrink-0 relative z-10">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <Trophy className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="default" className="bg-white/20 text-white hover:bg-white/30 border-white/40">
                      {goal.minute}'
                    </Badge>
                    <Badge variant="outline" className="bg-white/20 text-white border-white/40">
                      {goal.team === 'home' ? t('timeline.home') : t('timeline.away')}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-bold mb-1" data-testid="text-goal-scorer">
                    {goal.playerName}
                  </h3>
                  {goal.assistPlayerName && (
                    <p className="text-sm text-white/80">
                      Assist: {goal.assistPlayerName}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* Realistic celebration silhouette */}
            <div className="flex-1 flex items-end justify-end h-40 relative">
              <svg viewBox="0 0 500 200" className="w-full h-full" style={{ opacity: 0.4 }}>
                <defs>
                  <style>
                    {`.celebration-silhouette { fill: #003566; }`}
                  </style>
                </defs>
                {/* Person 1 - Goalkeeper jumping with arms raised */}
                <path className="celebration-silhouette" d="M 80 50 Q 75 45 80 40 Q 85 45 80 50 M 60 55 L 75 60 L 75 100 L 85 100 L 85 60 L 100 55 M 70 105 L 75 150 L 68 150 L 70 105 M 90 105 L 85 150 L 92 150 L 90 105" />
                
                {/* Person 2 - Player with one arm up celebrating */}
                <path className="celebration-silhouette" d="M 150 60 Q 145 55 150 50 Q 155 55 150 60 M 135 65 L 145 70 L 145 110 L 155 110 L 155 70 L 170 60 M 140 115 L 145 160 L 138 160 L 140 115 M 160 115 L 155 160 L 162 160 L 160 115" />
                
                {/* Person 3 - Player jumping, both arms high */}
                <path className="celebration-silhouette" d="M 220 45 Q 215 40 220 35 Q 225 40 220 45 M 200 50 L 215 55 L 215 90 L 225 90 L 225 55 L 240 50 M 210 95 L 215 135 L 208 135 L 210 95 M 230 95 L 225 135 L 232 135 L 230 95" />
                
                {/* Person 4 - Running player with arm raised */}
                <path className="celebration-silhouette" d="M 290 65 Q 285 60 290 55 Q 295 60 290 65 M 275 70 L 285 75 L 285 115 L 295 115 L 295 75 L 305 65 M 280 120 L 285 165 L 278 165 L 280 120 M 300 120 L 295 165 L 302 165 L 300 120" />
                
                {/* Person 5 - Celebrating with fist pump */}
                <path className="celebration-silhouette" d="M 360 70 Q 355 65 360 60 Q 365 65 360 70 M 350 75 L 355 80 L 355 120 L 365 120 L 365 80 L 375 70 M 350 125 L 355 170 L 348 170 L 350 125 M 370 125 L 365 170 L 372 170 L 370 125" />
                
                {/* Person 6 - Player with arms spread wide */}
                <path className="celebration-silhouette" d="M 430 55 Q 425 50 430 45 Q 435 50 430 55 M 410 60 L 425 65 L 425 105 L 435 105 L 435 65 L 450 60 M 420 110 L 425 155 L 418 155 L 420 110 M 440 110 L 435 155 L 442 155 L 440 110" />
              </svg>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // Multiple goals - show voting UI
  const handleSubmit = () => {
    if (selectedGoalId) {
      voteMutation.mutate(selectedGoalId);
    }
  };

  return (
    <Card className="p-6" data-testid="card-goal-voting">
      <div className="flex items-center gap-3 mb-4">
        <Target className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold">Goal of the Match</h2>
      </div>

      {!votingOpen && winner ? (
        <div className="bg-[#00A8E8] text-white rounded-lg p-6 mb-4 overflow-hidden relative">
          <div className="flex items-center gap-6">
            <div className="bg-[#003566] rounded-lg p-6 flex-shrink-0 relative z-10">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <Trophy className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-white/80 mb-2">Winner with {winner.votes} {winner.votes === 1 ? 'vote' : 'votes'}</p>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="default" className="bg-white/20 text-white hover:bg-white/30 border-white/40">
                      {winner.event.minute}'
                    </Badge>
                    <Badge variant="outline" className="bg-white/20 text-white border-white/40">
                      {winner.event.team === 'home' ? t('timeline.home') : t('timeline.away')}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-bold mb-1" data-testid="text-goal-winner-name">
                    {winner.event.playerName}
                  </h3>
                  {winner.event.assistPlayerName && (
                    <p className="text-sm text-white/80">
                      Assist: {winner.event.assistPlayerName}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* Realistic celebration silhouette */}
            <div className="flex-1 flex items-end justify-end h-40 relative">
              <svg viewBox="0 0 500 200" className="w-full h-full" style={{ opacity: 0.4 }}>
                <defs>
                  <style>
                    {`.celebration-silhouette { fill: #003566; }`}
                  </style>
                </defs>
                {/* Person 1 - Goalkeeper jumping with arms raised */}
                <path className="celebration-silhouette" d="M 80 50 Q 75 45 80 40 Q 85 45 80 50 M 60 55 L 75 60 L 75 100 L 85 100 L 85 60 L 100 55 M 70 105 L 75 150 L 68 150 L 70 105 M 90 105 L 85 150 L 92 150 L 90 105" />
                
                {/* Person 2 - Player with one arm up celebrating */}
                <path className="celebration-silhouette" d="M 150 60 Q 145 55 150 50 Q 155 55 150 60 M 135 65 L 145 70 L 145 110 L 155 110 L 155 70 L 170 60 M 140 115 L 145 160 L 138 160 L 140 115 M 160 115 L 155 160 L 162 160 L 160 115" />
                
                {/* Person 3 - Player jumping, both arms high */}
                <path className="celebration-silhouette" d="M 220 45 Q 215 40 220 35 Q 225 40 220 45 M 200 50 L 215 55 L 215 90 L 225 90 L 225 55 L 240 50 M 210 95 L 215 135 L 208 135 L 210 95 M 230 95 L 225 135 L 232 135 L 230 95" />
                
                {/* Person 4 - Running player with arm raised */}
                <path className="celebration-silhouette" d="M 290 65 Q 285 60 290 55 Q 295 60 290 65 M 275 70 L 285 75 L 285 115 L 295 115 L 295 75 L 305 65 M 280 120 L 285 165 L 278 165 L 280 120 M 300 120 L 295 165 L 302 165 L 300 120" />
                
                {/* Person 5 - Celebrating with fist pump */}
                <path className="celebration-silhouette" d="M 360 70 Q 355 65 360 60 Q 365 65 360 70 M 350 75 L 355 80 L 355 120 L 365 120 L 365 80 L 375 70 M 350 125 L 355 170 L 348 170 L 350 125 M 370 125 L 365 170 L 372 170 L 370 125" />
                
                {/* Person 6 - Player with arms spread wide */}
                <path className="celebration-silhouette" d="M 430 55 Q 425 50 430 45 Q 435 50 430 55 M 410 60 L 425 65 L 425 105 L 435 105 L 435 65 L 450 60 M 420 110 L 425 155 L 418 155 L 420 110 M 440 110 L 435 155 L 442 155 L 440 110" />
              </svg>
            </div>
          </div>
        </div>
      ) : votingOpen ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Vote for the best goal of this match:
          </p>
          
          {/* Show goals list (visible to everyone) */}
          {user ? (
            <RadioGroup value={selectedGoalId || ""} onValueChange={setSelectedGoalId}>
              <div className="space-y-3">
                {goalEvents.map((goal, index) => {
                  const voteCount = goalRankings?.find(r => r.event.id === goal.id)?.votes || 0;
                  return (
                    <div
                      key={goal.id}
                      className={`border rounded-lg p-4 ${
                        selectedGoalId === goal.id ? "border-primary bg-primary/5 hover-elevate" : "border-muted"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <RadioGroupItem
                          value={goal.id}
                          id={`goal-${goal.id}`}
                          data-testid={`radio-goal-${index}`}
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor={`goal-${goal.id}`}
                            className="cursor-pointer flex flex-col gap-2"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="default" className="bg-primary">
                                {goal.minute}'
                              </Badge>
                              <Badge variant="outline">
                                {goal.team === 'home' ? t('timeline.home') : t('timeline.away')}
                              </Badge>
                              {voteCount > 0 && (
                                <Badge variant="secondary">
                                  {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                                </Badge>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-base" data-testid={`text-goal-scorer-${index}`}>
                                {goal.playerName}
                              </p>
                              {goal.assistPlayerName && (
                                <p className="text-sm text-muted-foreground">
                                  Assist: {goal.assistPlayerName}
                                </p>
                              )}
                            </div>
                          </Label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </RadioGroup>
          ) : (
            <div className="space-y-3">
              {goalEvents.map((goal, index) => {
                const voteCount = goalRankings?.find(r => r.event.id === goal.id)?.votes || 0;
                return (
                  <div
                    key={goal.id}
                    className="border rounded-lg p-4 border-muted"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="default" className="bg-primary">
                            {goal.minute}'
                          </Badge>
                          <Badge variant="outline">
                            {goal.team === 'home' ? t('timeline.home') : t('timeline.away')}
                          </Badge>
                          {voteCount > 0 && (
                            <Badge variant="secondary">
                              {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                            </Badge>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-base" data-testid={`text-goal-scorer-${index}`}>
                            {goal.playerName}
                          </p>
                          {goal.assistPlayerName && (
                            <p className="text-sm text-muted-foreground">
                              Assist: {goal.assistPlayerName}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          
          {/* Vote button or Login prompt */}
          {user ? (
            <Button
              onClick={handleSubmit}
              disabled={!selectedGoalId || voteMutation.isPending}
              className="w-full"
              data-testid="button-submit-goal-vote"
            >
              {voteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Voting...
                </>
              ) : (
                "Vote Now"
              )}
            </Button>
          ) : (
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground mb-3">
                Please log in to vote for Goal of the Match
              </p>
              <Button
                variant="default"
                onClick={() => window.location.href = '/login'}
                data-testid="button-login-to-vote"
              >
                Log In
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-muted/50 rounded-lg p-4 text-center">
          <p className="text-sm text-muted-foreground">
            {votingStatus === "not_started" 
              ? "Voting starts after the match" 
              : "Voting is closed"}
          </p>
        </div>
      )}

      {loadingRankings && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}
    </Card>
  );
}
