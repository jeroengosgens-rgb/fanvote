import { Link } from "wouter";
import { Calendar, MapPin, Users, Target } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShareImageButton } from "@/components/ShareImageButton";
import { FollowButton } from "@/components/FollowButton";
import { ReactionBar } from "@/components/ReactionBar";
import GoalVotingCard from "@/components/GoalVotingCard";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player } from "@shared/schema";

interface GoalScorer {
  playerName: string;
  minute: number;
  team: string;
  assistPlayerName?: string | null;
}

interface MatchCardProps {
  match: Match;
  playerCount: number;
  topPlayers?: Array<{ player: Player; points: number; totalPoints: number }>;
  goalScorers?: GoalScorer[];
  rankings?: Array<{ player: Player; points: number; totalPoints: number }>;
  timelineEvents?: any[];
  onVoteClick: () => void;
}

export default function MatchCard({ match, playerCount, topPlayers = [], goalScorers = [], rankings = [], timelineEvents = [], onVoteClick }: MatchCardProps) {
  const { t } = useLanguage();
  
  // Check if voting is still open (1 hour after match end)
  const isVotingOpen = () => {
    if (!match.matchDateTime) {
      return true; // Legacy matches always allow voting
    }
    
    const now = new Date();
    const matchStart = new Date(match.matchDateTime);
    const matchEnd = new Date(matchStart.getTime() + 2 * 60 * 60 * 1000); // Match ends 2 hours after start
    const votingDeadline = new Date(matchEnd.getTime() + 1 * 60 * 60 * 1000); // Voting closes 1 hour after match end
    
    return now < votingDeadline;
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "live":
        return "bg-destructive text-destructive-foreground";
      case "upcoming":
        return "bg-primary text-primary-foreground";
      case "completed":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const getBaseTeamName = (fullTeamName: string) => {
    // Extract base team name (remove U17-1, Senioren-1, etc.)
    // Example: "Ajax U17-1" -> "Ajax", "Feyenoord Senioren-1" -> "Feyenoord"
    const parts = fullTeamName.split(' ');
    // Remove the last part if it looks like an age category or team number
    if (parts.length > 1 && /^(U\d+|Senioren|JO\d+|MO\d+)-\d+$/.test(parts[parts.length - 1])) {
      return parts.slice(0, -1).join(' ');
    }
    return fullTeamName;
  };

  const getTeamNameForGoal = (team: string) => {
    if (team === "home") {
      return getBaseTeamName(match.homeTeam);
    } else if (team === "away") {
      return getBaseTeamName(match.awayTeam);
    }
    return "";
  };

  const getMinutesPlayed = () => {
    if (match.status === "completed") {
      return "Full Time";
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
      return "Full Time";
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
      return `${firstHalfDuration + secondHalfMins}'`;
    }
    
    // If halftime or end of first half, show first half duration
    if (hasHalftime || hasEndFirstHalf) {
      const firstHalfDuration = match.firstHalfDuration || 45;
      return `${firstHalfDuration}'`;
    }
    
    // If first half started, calculate from start of first half
    if (hasStartFirstHalf) {
      const startFirstHalfEvent = timelineEvents.find(e => e.type === "start_first_half");
      const now = new Date();
      const startTime = new Date(startFirstHalfEvent.timestamp);
      const diffMs = now.getTime() - startTime.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      return diffMins > 0 ? `${diffMins}'` : "0'";
    }
    
    // Match not started yet
    return null;
  };

  return (
    <Link href={`/match/${match.id}`} className="block h-full">
      <Card className="hover-elevate overflow-visible border-primary/30 shadow-[0_0_12px_rgba(0,168,232,0.15)] flex flex-col h-full cursor-pointer" data-testid={`card-match-${match.id}`}>
      <CardHeader className="space-y-0 pb-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(match.status)} data-testid={`status-${match.id}`}>
              {t(`status.${match.status}`)}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span data-testid={`text-player-count-${match.id}`}>{playerCount}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <ShareImageButton 
              match={match}
              rankings={rankings}
              variant="ghost"
              size="icon"
            />
            <FollowButton matchId={match.id} showCount={false} variant="ghost" size="icon" />
          </div>
        </div>
        
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-col items-center flex-1 min-w-0">
            {match.homeTeamLogo && (
              <img 
                src={match.homeTeamLogo} 
                alt={match.homeTeam} 
                className="h-10 w-10 sm:h-12 sm:w-12 rounded-md mb-2 object-contain"
              />
            )}
            <h3 className="text-sm sm:text-base font-medium text-center leading-tight break-words" data-testid={`text-home-team-${match.id}`}>
              {getBaseTeamName(match.homeTeam)}
            </h3>
          </div>
          
          <div className="flex flex-col items-center justify-center gap-1 min-w-[80px] sm:min-w-[100px]">
            {match.status === "upcoming" ? (
              <div className="text-xl sm:text-2xl font-bold text-muted-foreground">vs</div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl sm:text-3xl font-bold tabular-nums" data-testid={`text-home-score-${match.id}`}>
                    {match.homeScore ?? 0}
                  </span>
                  <span className="text-xl sm:text-2xl font-bold text-muted-foreground">-</span>
                  <span className="text-2xl sm:text-3xl font-bold tabular-nums" data-testid={`text-away-score-${match.id}`}>
                    {match.awayScore ?? 0}
                  </span>
                </div>
                {getMinutesPlayed() && (
                  <div className="text-xs sm:text-sm font-medium text-muted-foreground tabular-nums" data-testid={`text-minutes-${match.id}`}>
                    {getMinutesPlayed()}
                  </div>
                )}
              </>
            )}
          </div>
          
          <div className="flex flex-col items-center flex-1 min-w-0">
            {match.awayTeamLogo && (
              <img 
                src={match.awayTeamLogo} 
                alt={match.awayTeam} 
                className="h-10 w-10 sm:h-12 sm:w-12 rounded-md mb-2 object-contain"
              />
            )}
            <h3 className="text-sm sm:text-base font-medium text-center leading-tight break-words" data-testid={`text-away-team-${match.id}`}>
              {getBaseTeamName(match.awayTeam)}
            </h3>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 flex-1">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span data-testid={`text-date-${match.id}`}>{match.date}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span data-testid={`text-venue-${match.id}`}>{match.venue}</span>
        </div>

        {goalScorers.length > 0 && (
          <div className="pt-2 border-t">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1">
              <Target className="h-3 w-3" />
              {t("match.goals")}
            </h4>
            <div className="space-y-1">
              {goalScorers.map((goal, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-primary tabular-nums" data-testid={`text-goal-minute-${index}-${match.id}`}>
                    {goal.minute}'
                  </span>
                  <span data-testid={`text-goal-scorer-${index}-${match.id}`}>
                    {goal.playerName}
                    {goal.assistPlayerName && (
                      <span className="text-muted-foreground"> ({goal.assistPlayerName})</span>
                    )}
                    <span className="text-muted-foreground"> - {getTeamNameForGoal(goal.team)}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {topPlayers.length > 0 && (
          <div className="pt-2 border-t">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
              {match.gender === "female" ? "Woman of the Match" : "Man of the Match"}
            </h4>
            <div className="space-y-1">
              {topPlayers.slice(0, 3).map((item, index) => (
                <div key={item.player.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground w-4">{index + 1}.</span>
                    <span data-testid={`text-top-player-${index}-${match.id}`}>
                      {item.player.name}
                    </span>
                  </div>
                  <span className="text-muted-foreground" data-testid={`text-top-player-points-${index}-${match.id}`}>
                    {item.points} {t("match.points")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {goalScorers.length > 1 && (
          <div className="pt-2 border-t" onClick={(e) => e.preventDefault()}>
            <GoalVotingCard matchId={match.id} matchDateTime={match.matchDateTime} compact={true} />
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        <div className="w-full">
          {match.status === "completed" && !isVotingOpen() ? (
            <Button 
              className="w-full" 
              variant="default"
              data-testid={`button-view-results-${match.id}`}
              onClick={(e) => {
                e.preventDefault();
                window.location.href = `/match/${match.id}/results`;
              }}
            >
              {t("match.viewWinner")}
            </Button>
          ) : (
            <Button 
              className="w-full" 
              data-testid={`button-vote-${match.id}`}
            >
              {t("match.voteNow")}
            </Button>
          )}
        </div>
        <div className="flex items-start justify-start w-full pt-2 border-t">
          <div onClick={(e) => e.preventDefault()}>
            <ReactionBar matchId={match.id} variant="ghost" size="sm" />
          </div>
        </div>
      </CardFooter>
    </Card>
    </Link>
  );
}
