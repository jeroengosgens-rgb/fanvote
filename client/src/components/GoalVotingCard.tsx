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
        <div className="bg-[#00A8E8] text-white rounded-lg p-6 overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="bg-[#003566] rounded-lg p-6 flex-shrink-0">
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
            {/* Cheering crowd silhouette */}
            <div className="flex-1 flex items-end justify-end h-32">
              <svg viewBox="0 0 400 100" className="w-full h-full" style={{ color: '#003566' }}>
                <g fill="currentColor" opacity="0.6">
                  {/* Person 1 - arms up */}
                  <ellipse cx="30" cy="15" rx="8" ry="10" />
                  <rect x="26" y="25" width="8" height="35" rx="3" />
                  <line x1="30" y1="30" x2="20" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="30" y1="30" x2="40" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="24" y="60" width="5" height="40" rx="2" />
                  <rect x="31" y="60" width="5" height="40" rx="2" />
                  
                  {/* Person 2 - arms raised */}
                  <ellipse cx="70" cy="20" rx="9" ry="11" />
                  <rect x="65" y="31" width="10" height="30" rx="3" />
                  <line x1="70" y1="35" x2="58" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="70" y1="35" x2="82" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="63" y="61" width="6" height="39" rx="2" />
                  <rect x="71" y="61" width="6" height="39" rx="2" />
                  
                  {/* Person 3 - one arm up */}
                  <ellipse cx="115" cy="18" rx="8" ry="10" />
                  <rect x="111" y="28" width="8" height="32" rx="3" />
                  <line x1="115" y1="32" x2="125" y2="18" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="115" y1="32" x2="108" y2="45" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="109" y="60" width="5" height="40" rx="2" />
                  <rect x="116" y="60" width="5" height="40" rx="2" />
                  
                  {/* Person 4 - both arms up */}
                  <ellipse cx="155" cy="22" rx="9" ry="11" />
                  <rect x="150" y="33" width="10" height="28" rx="3" />
                  <line x1="155" y1="37" x2="143" y2="23" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="155" y1="37" x2="167" y2="23" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="148" y="61" width="6" height="39" rx="2" />
                  <rect x="156" y="61" width="6" height="39" rx="2" />
                  
                  {/* Person 5 - arms spread */}
                  <ellipse cx="200" cy="16" rx="8" ry="10" />
                  <rect x="196" y="26" width="8" height="34" rx="3" />
                  <line x1="200" y1="30" x2="185" y2="25" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="200" y1="30" x2="215" y2="25" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="194" y="60" width="5" height="40" rx="2" />
                  <rect x="201" y="60" width="5" height="40" rx="2" />
                  
                  {/* Person 6 - celebrating */}
                  <ellipse cx="245" cy="19" rx="9" ry="11" />
                  <rect x="240" y="30" width="10" height="31" rx="3" />
                  <line x1="245" y1="34" x2="233" y2="19" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="245" y1="34" x2="257" y2="19" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="238" y="61" width="6" height="39" rx="2" />
                  <rect x="246" y="61" width="6" height="39" rx="2" />
                  
                  {/* Person 7 - jumping */}
                  <ellipse cx="290" cy="12" rx="8" ry="10" />
                  <rect x="286" y="22" width="8" height="33" rx="3" />
                  <line x1="290" y1="26" x2="278" y2="12" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="290" y1="26" x2="302" y2="12" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="284" y="55" width="5" height="45" rx="2" />
                  <rect x="291" y="55" width="5" height="45" rx="2" />
                  
                  {/* Person 8 - arms high */}
                  <ellipse cx="335" cy="17" rx="9" ry="11" />
                  <rect x="330" y="28" width="10" height="30" rx="3" />
                  <line x1="335" y1="32" x2="323" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="335" y1="32" x2="347" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="328" y="58" width="6" height="42" rx="2" />
                  <rect x="336" y="58" width="6" height="42" rx="2" />
                  
                  {/* Person 9 - celebrating */}
                  <ellipse cx="375" cy="20" rx="8" ry="10" />
                  <rect x="371" y="30" width="8" height="32" rx="3" />
                  <line x1="375" y1="34" x2="363" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="375" y1="34" x2="387" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="369" y="62" width="5" height="38" rx="2" />
                  <rect x="376" y="62" width="5" height="38" rx="2" />
                </g>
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
        <div className="bg-[#00A8E8] text-white rounded-lg p-6 mb-4 overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="bg-[#003566] rounded-lg p-6 flex-shrink-0">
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
            {/* Cheering crowd silhouette */}
            <div className="flex-1 flex items-end justify-end h-32">
              <svg viewBox="0 0 400 100" className="w-full h-full" style={{ color: '#003566' }}>
                <g fill="currentColor" opacity="0.6">
                  {/* Person 1 - arms up */}
                  <ellipse cx="30" cy="15" rx="8" ry="10" />
                  <rect x="26" y="25" width="8" height="35" rx="3" />
                  <line x1="30" y1="30" x2="20" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="30" y1="30" x2="40" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="24" y="60" width="5" height="40" rx="2" />
                  <rect x="31" y="60" width="5" height="40" rx="2" />
                  
                  {/* Person 2 - arms raised */}
                  <ellipse cx="70" cy="20" rx="9" ry="11" />
                  <rect x="65" y="31" width="10" height="30" rx="3" />
                  <line x1="70" y1="35" x2="58" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="70" y1="35" x2="82" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="63" y="61" width="6" height="39" rx="2" />
                  <rect x="71" y="61" width="6" height="39" rx="2" />
                  
                  {/* Person 3 - one arm up */}
                  <ellipse cx="115" cy="18" rx="8" ry="10" />
                  <rect x="111" y="28" width="8" height="32" rx="3" />
                  <line x1="115" y1="32" x2="125" y2="18" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="115" y1="32" x2="108" y2="45" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="109" y="60" width="5" height="40" rx="2" />
                  <rect x="116" y="60" width="5" height="40" rx="2" />
                  
                  {/* Person 4 - both arms up */}
                  <ellipse cx="155" cy="22" rx="9" ry="11" />
                  <rect x="150" y="33" width="10" height="28" rx="3" />
                  <line x1="155" y1="37" x2="143" y2="23" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="155" y1="37" x2="167" y2="23" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="148" y="61" width="6" height="39" rx="2" />
                  <rect x="156" y="61" width="6" height="39" rx="2" />
                  
                  {/* Person 5 - arms spread */}
                  <ellipse cx="200" cy="16" rx="8" ry="10" />
                  <rect x="196" y="26" width="8" height="34" rx="3" />
                  <line x1="200" y1="30" x2="185" y2="25" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="200" y1="30" x2="215" y2="25" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="194" y="60" width="5" height="40" rx="2" />
                  <rect x="201" y="60" width="5" height="40" rx="2" />
                  
                  {/* Person 6 - celebrating */}
                  <ellipse cx="245" cy="19" rx="9" ry="11" />
                  <rect x="240" y="30" width="10" height="31" rx="3" />
                  <line x1="245" y1="34" x2="233" y2="19" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="245" y1="34" x2="257" y2="19" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="238" y="61" width="6" height="39" rx="2" />
                  <rect x="246" y="61" width="6" height="39" rx="2" />
                  
                  {/* Person 7 - jumping */}
                  <ellipse cx="290" cy="12" rx="8" ry="10" />
                  <rect x="286" y="22" width="8" height="33" rx="3" />
                  <line x1="290" y1="26" x2="278" y2="12" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="290" y1="26" x2="302" y2="12" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="284" y="55" width="5" height="45" rx="2" />
                  <rect x="291" y="55" width="5" height="45" rx="2" />
                  
                  {/* Person 8 - arms high */}
                  <ellipse cx="335" cy="17" rx="9" ry="11" />
                  <rect x="330" y="28" width="10" height="30" rx="3" />
                  <line x1="335" y1="32" x2="323" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="335" y1="32" x2="347" y2="15" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="328" y="58" width="6" height="42" rx="2" />
                  <rect x="336" y="58" width="6" height="42" rx="2" />
                  
                  {/* Person 9 - celebrating */}
                  <ellipse cx="375" cy="20" rx="8" ry="10" />
                  <rect x="371" y="30" width="8" height="32" rx="3" />
                  <line x1="375" y1="34" x2="363" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <line x1="375" y1="34" x2="387" y2="20" strokeWidth="4" stroke="currentColor" strokeLinecap="round" />
                  <rect x="369" y="62" width="5" height="38" rx="2" />
                  <rect x="376" y="62" width="5" height="38" rx="2" />
                </g>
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
