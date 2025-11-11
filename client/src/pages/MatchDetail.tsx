import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Loader2, Pencil, ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ShareImageButton } from "@/components/ShareImageButton";
import { FollowButton } from "@/components/FollowButton";
import { CommentSection } from "@/components/CommentSection";
import { TeamRosterCard } from "@/components/TeamRosterCard";
import RankingsLeaderboard from "@/components/RankingsLeaderboard";
import SponsorBar from "@/components/SponsorBar";
import VoteModal from "@/components/VoteModal";
import { MatchTimeline } from "@/components/MatchTimeline";
import { TimelineAdmin } from "@/components/TimelineAdmin";
import { AccessManagement } from "@/components/AccessManagement";
import GoalVotingCard from "@/components/GoalVotingCard";
import PredictionsCard from "@/components/PredictionsCard";
import PredictionResultsCard from "@/components/PredictionResultsCard";
import VoteResultsCard from "@/components/VoteResultsCard";
import { PrizeCabinet } from "@/components/PrizeCabinet";
import { PrizeShowcase } from "@/components/PrizeShowcase";
import MatchProgressBar from "@/components/MatchProgressBar";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player, Sponsor, Prediction } from "@shared/schema";

export default function MatchDetail() {
  const { t } = useLanguage();
  const [, params] = useRoute("/match/:id");
  const matchId = params?.id;
  const [voteModalOpen, setVoteModalOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);

  // Scroll to top when match page loads or changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [matchId]);

  // Helper function to clean team names (remove Senioren-1, U17-1, etc.)
  const getBaseTeamName = (fullTeamName: string) => {
    const parts = fullTeamName.split(' ');
    if (parts.length > 1 && /^(U\d+|Senioren|JO\d+|MO\d+)-\d+$/.test(parts[parts.length - 1])) {
      return parts.slice(0, -1).join(' ');
    }
    return fullTeamName;
  };

  // Fetch match data
  const { data: matchData, isLoading: isLoadingMatch } = useQuery<{ match: Match; players: Player[]; sponsors: Sponsor[] }>({
    queryKey: ["/api/matches", matchId],
    enabled: !!matchId,
  });

  // Fetch rankings
  interface PlayerRanking {
    player: Player;
    bestVotes: number;
    secondBestVotes: number;
    thirdBestVotes: number;
    totalPoints: number;
  }

  const { data: rankings, isLoading: isLoadingRankings } = useQuery<PlayerRanking[]>({
    queryKey: ["/api/matches", matchId, "rankings"],
    enabled: !!matchId,
  });

  // Fetch timeline events
  const { data: timelineEvents = [] } = useQuery<any[]>({
    queryKey: ["/api/matches", matchId, "timeline"],
    enabled: !!matchId,
  });

  // Check if user is authenticated
  const { data: user } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/user"],
  });

  // Fetch user permissions for this match
  const { data: permissions } = useQuery<{
    isModerator: boolean;
    canManageInvites: boolean;
    canManageTimeline: boolean;
    canDeleteMatch: boolean;
  }>({
    queryKey: ["/api/matches", matchId, "permissions"],
    enabled: !!matchId && !!user,
  });

  // Fetch player vote status
  const { data: voteStatus } = useQuery<{ hasVoted: boolean }>({
    queryKey: ["/api/matches", matchId, "vote/status"],
    enabled: !!matchId,
  });

  // Fetch goal vote status
  const { data: goalVoteStatus } = useQuery<{ hasVoted: boolean }>({
    queryKey: ["/api/matches", matchId, "goal-vote/status"],
    enabled: !!matchId,
  });

  // Fetch user's prediction
  const { data: userPrediction } = useQuery<Prediction | null>({
    queryKey: ["/api/matches", matchId, "predictions"],
    enabled: !!matchId && !!user,
    staleTime: 0,
    gcTime: 0,
  });

  if (isLoadingMatch || isLoadingRankings) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!matchData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">{t("match.notFound")}</h2>
          <Link href="/">
            <Button>{t("common.backToHome")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { match, players, sponsors } = matchData;
  const homePlayers = players
    .filter((p: Player) => p.team === "home")
    .sort((a, b) => {
      if (a.isStarting !== b.isStarting) {
        return (b.isStarting || 0) - (a.isStarting || 0);
      }
      return (a.jerseyNumber || 999) - (b.jerseyNumber || 999);
    });
  const awayPlayers = players
    .filter((p: Player) => p.team === "away")
    .sort((a, b) => {
      if (a.isStarting !== b.isStarting) {
        return (b.isStarting || 0) - (a.isStarting || 0);
      }
      return (a.jerseyNumber || 999) - (b.jerseyNumber || 999);
    });

  // Calculate minutes played based on timeline events (manual control)
  const getMinutesPlayed = () => {
    if (match.status === "completed") {
      return t("match.fullTime");
    }
    if (match.status === "upcoming") {
      return null;
    }
    
    // Check timeline events for manual match control
    const hasStartFirstHalf = timelineEvents.some(e => e.type === "start_first_half");
    const hasEndFirstHalf = timelineEvents.some(e => e.type === "end_first_half");
    const hasHalftime = timelineEvents.some(e => e.type === "halftime");
    const hasStartSecondHalf = timelineEvents.some(e => e.type === "start_second_half");
    const hasEndMatch = timelineEvents.some(e => e.type === "end_match");
    
    // If match ended, show Full Time
    if (hasEndMatch) {
      return t("match.fullTime");
    }
    
    // If second half started, calculate from start of second half
    if (hasStartSecondHalf) {
      const startSecondHalfEvent = timelineEvents.find(e => e.type === "start_second_half");
      const now = new Date();
      const startTime = new Date(startSecondHalfEvent.timestamp);
      const diffMs = now.getTime() - startTime.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const firstHalfDuration = match.firstHalfDuration || 45;
      // Second half starts at firstHalfDuration + 1 (e.g., 46')
      const secondHalfMins = Math.max(1, diffMins + 1);
      return `${firstHalfDuration + secondHalfMins}' ${t("match.minute")}`;
    }
    
    // If halftime or end of first half, show first half duration
    if (hasHalftime || hasEndFirstHalf) {
      const firstHalfDuration = match.firstHalfDuration || 45;
      return `${firstHalfDuration}' ${t("match.minute")}`;
    }
    
    // If first half started, calculate from start of first half
    if (hasStartFirstHalf) {
      const startFirstHalfEvent = timelineEvents.find(e => e.type === "start_first_half");
      const now = new Date();
      const startTime = new Date(startFirstHalfEvent.timestamp);
      const diffMs = now.getTime() - startTime.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      return diffMins > 0 ? `${diffMins}' ${t("match.minute")}` : `0' ${t("match.minute")}`;
    }
    
    // Match not started yet
    return null;
  };

  const handleSubmitVote = async (bestId: string, secondBestId: string, thirdBestId: string) => {
    const sessionId = sessionStorage.getItem("sessionId") || crypto.randomUUID();
    sessionStorage.setItem("sessionId", sessionId);

    const response = await fetch(`/api/matches/${matchId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, bestPlayerId: bestId, secondBestPlayerId: secondBestId, thirdBestPlayerId: thirdBestId }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to submit vote");
    }

    const result = await response.json();
    
    // Refresh rankings after successful vote
    queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "rankings"] });
    
    return result;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
          <Link href="/">
            <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              {t("common.backToMatches")}
            </Button>
          </Link>

          {/* Match Info Card - Full Width */}
          <div className="w-full">
            <div className="bg-white dark:bg-gray-50 border-2 border-[#003566]/20 rounded-xl overflow-hidden" style={{boxShadow: '0 10px 30px rgba(0, 53, 102, 0.4)'}}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
                {/* Left: Match Teams & Score */}
                <div className="flex flex-col items-center justify-center">
                  <div className="flex items-center gap-8 mb-4">
                    <div className="flex flex-col items-center">
                      {match.homeTeamLogo && (
                        <div className="h-32 w-32 rounded-xl bg-white flex items-center justify-center mb-2 shadow-md p-1">
                          <img src={match.homeTeamLogo} alt={match.homeTeam} className="h-full w-full object-contain" />
                        </div>
                      )}
                      <h2 className="text-lg font-bold text-center max-w-[100px] leading-tight" data-testid="text-home-team">
                        {getBaseTeamName(match.homeTeam)}
                      </h2>
                    </div>
                    
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-center gap-3">
                        <div className="text-5xl font-bold" data-testid="text-home-score">
                          {match.homeScore ?? 0}
                        </div>
                        <div className="text-3xl font-bold text-muted-foreground">-</div>
                        <div className="text-5xl font-bold" data-testid="text-away-score">
                          {match.awayScore ?? 0}
                        </div>
                      </div>
                      {getMinutesPlayed() && (
                        <div className="text-sm font-medium text-muted-foreground" data-testid="text-minutes-played">
                          {getMinutesPlayed()}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-center">
                      {match.awayTeamLogo && (
                        <div className="h-32 w-32 rounded-xl bg-white flex items-center justify-center mb-2 shadow-md p-1">
                          <img src={match.awayTeamLogo} alt={match.awayTeam} className="h-full w-full object-contain" />
                        </div>
                      )}
                      <h2 className="text-lg font-bold text-center max-w-[100px] leading-tight" data-testid="text-away-team">
                        {getBaseTeamName(match.awayTeam)}
                      </h2>
                    </div>
                  </div>
                </div>

                {/* Right: Match Details & Actions */}
                <div className="flex flex-col gap-4">
                  <div className="space-y-3">
                    <Badge className="bg-primary text-primary-foreground text-sm" data-testid="status-match">
                      {t(`status.${match.status}`)}
                    </Badge>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="text-date">
                      <span className="font-semibold">📅</span>
                      <span>
                        {match.matchDateTime ? new Date(match.matchDateTime).toLocaleString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : match.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="text-venue">
                      <span className="font-semibold">📍</span>
                      <span>{match.venue}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mt-auto">
                    <Button 
                      onClick={() => setVoteModalOpen(true)}
                      size="lg"
                      variant="default"
                      className="flex-1 min-w-[120px] bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white font-bold uppercase tracking-wider text-base px-8 py-6 whitespace-nowrap"
                      data-testid={`button-vote-${matchId}`}
                    >
                      {t("match.voteNow")}
                    </Button>
                    {permissions?.canManageInvites && (
                      <AccessManagement matchId={match.id} />
                    )}
                    <Link href={`/match/${matchId}/edit`}>
                      <Button variant="outline" size="icon" data-testid="button-edit-match">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </Link>
                    <FollowButton matchId={match.id} showCount={false} variant="outline" size="icon" />
                    <ShareImageButton 
                      match={match}
                      rankings={rankings}
                      variant="outline"
                      size="icon"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <VoteModal
        open={voteModalOpen}
        onClose={() => setVoteModalOpen(false)}
        matchId={matchId || ""}
        homeTeam={match.homeTeam}
        awayTeam={match.awayTeam}
        onSubmitVote={handleSubmitVote}
      />

      <SponsorBar sponsors={sponsors} />

      {/* Prize Showcase - Only shown if match has real prizes */}
      <PrizeShowcase matchId={match.id} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Progress Bar - Only show if user is authenticated */}
        {user && (
          <div className="mb-6 bg-card border-2 rounded-xl shadow-md p-6">
            <MatchProgressBar
              hasPlayerVote={voteStatus?.hasVoted || false}
              hasGoalVote={goalVoteStatus?.hasVoted || false}
              hasPrediction={!!userPrediction}
              predictionData={(userPrediction && userPrediction.matchId === matchId) ? {
                halftimeScoreHome: userPrediction.halftimeScoreHome,
                halftimeScoreAway: userPrediction.halftimeScoreAway,
                finalScoreHome: userPrediction.finalScoreHome,
                finalScoreAway: userPrediction.finalScoreAway,
                firstGoalMinute: userPrediction.firstGoalMinute,
                firstGoalScorer: userPrediction.firstGoalScorer,
                firstScoringTeam: userPrediction.firstScoringTeam,
                totalGoalsFirstHalf: userPrediction.totalGoalsFirstHalf,
                totalGoalsSecondHalf: userPrediction.totalGoalsSecondHalf,
                totalGoalsMatch: userPrediction.totalGoalsMatch
              } : undefined}
            />
          </div>
        )}

        <div className="space-y-6">
          {/* Toggle All Button */}
          <div className="flex justify-end mb-2">
            <button
              onClick={() => setAllOpen(!allOpen)}
              className="text-sm font-semibold text-primary hover:text-primary/80 uppercase tracking-wide"
              data-testid="button-toggle-all"
            >
              {allOpen ? t("match.closeAll") : t("match.openAll")}
            </button>
          </div>

          {/* Opstelling (Teams & Players) - Collapsible */}
          <Collapsible open={allOpen} onOpenChange={(open) => !allOpen && setAllOpen(open)}>
            <CollapsibleTrigger className="w-full" data-testid="toggle-teams">
              <div className="flex items-center justify-between w-full p-4 bg-card border-2 rounded-xl shadow-md hover-elevate active-elevate-2">
                <h2 className="text-xl font-bold">{t("match.teamsPlayers")}</h2>
                <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="bg-card border-2 rounded-xl shadow-md p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <TeamRosterCard
                    teamName={getBaseTeamName(match.homeTeam)}
                    teamLogo={match.homeTeamLogo}
                    players={homePlayers}
                    testIdPrefix="home"
                  />
                  <TeamRosterCard
                    teamName={getBaseTeamName(match.awayTeam)}
                    teamLogo={match.awayTeamLogo}
                    players={awayPlayers}
                    testIdPrefix="away"
                  />
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Timeline - Collapsible */}
          <Collapsible open={allOpen} onOpenChange={(open) => !allOpen && setAllOpen(open)}>
            <CollapsibleTrigger className="w-full" data-testid="toggle-timeline">
              <div className="flex items-center justify-between w-full p-4 bg-card border-2 rounded-xl shadow-md hover-elevate active-elevate-2">
                <h2 className="text-xl font-bold">{t("timeline.title")}</h2>
                <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="bg-card border-2 rounded-xl shadow-md p-6 space-y-6">
                <MatchTimeline matchId={match.id} />
                {permissions?.canManageTimeline && <TimelineAdmin matchId={match.id} />}
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Goal of the Match Voting */}
          <GoalVotingCard matchId={match.id} matchDateTime={match.matchDateTime} />

          {/* Match Predictions - Show results for completed matches */}
          {match.status === 'completed' ? (
            <PredictionResultsCard match={match} open={allOpen} />
          ) : (
            <PredictionsCard match={match} players={players} user={user} open={allOpen} />
          )}

          {/* Vote Results or Vote Now - Show results for completed matches */}
          {match.status === 'completed' ? (
            <VoteResultsCard match={match} open={allOpen} />
          ) : (
            <Collapsible open={allOpen} onOpenChange={(open) => !allOpen && setAllOpen(open)}>
              <CollapsibleTrigger className="w-full" data-testid="toggle-vote">
                <div className="flex items-center justify-between w-full p-4 bg-card border-2 rounded-xl shadow-md hover-elevate active-elevate-2">
                  <h2 className="text-xl font-bold">{t("vote.title")}</h2>
                  <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2">
                <div className="bg-card border-2 rounded-xl shadow-md p-6 space-y-6">
                  <Button
                    onClick={() => setVoteModalOpen(true)}
                    className="w-full"
                    size="lg"
                    data-testid="button-vote-now"
                  >
                    {t("vote.title")}
                  </Button>
                  {match.status !== "upcoming" && rankings && rankings.some(r => r.totalPoints > 0) && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">{t("match.rankings")}</h3>
                      <RankingsLeaderboard rankings={rankings} />
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Prize Cabinet - Collapsible */}
          <Collapsible open={allOpen} onOpenChange={(open) => !allOpen && setAllOpen(open)}>
            <CollapsibleTrigger className="w-full" data-testid="toggle-prize-cabinet">
              <div className="flex items-center justify-between w-full p-4 bg-card border-2 rounded-xl shadow-md hover-elevate active-elevate-2">
                <h2 className="text-xl font-bold">{t("prize.cabinetTitle")}</h2>
                <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <div className="bg-card border-2 rounded-xl shadow-md p-6">
                <PrizeCabinet matchId={match.id} />
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Comments - Always Open */}
          <section>
            <div className="bg-card border-2 rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">{t("match.comments")}</h2>
              <CommentSection matchId={match.id} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
