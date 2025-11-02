import { Link } from "wouter";
import { Calendar, MapPin, Users } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShareButton } from "@/components/ShareButton";
import { FollowButton } from "@/components/FollowButton";
import { ReactionBar } from "@/components/ReactionBar";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player } from "@shared/schema";

interface MatchCardProps {
  match: Match;
  playerCount: number;
  topPlayers?: Array<{ player: Player; points: number }>;
  onVoteClick: () => void;
}

export default function MatchCard({ match, playerCount, topPlayers = [], onVoteClick }: MatchCardProps) {
  const { t } = useLanguage();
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
            <ShareButton 
              matchId={match.id}
              homeTeam={match.homeTeam}
              awayTeam={match.awayTeam}
              date={match.date}
              variant="ghost"
              size="icon"
            />
            <FollowButton matchId={match.id} showCount={false} variant="ghost" size="icon" />
          </div>
        </div>
        
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col items-center flex-1">
            {match.homeTeamLogo && (
              <img 
                src={match.homeTeamLogo} 
                alt={match.homeTeam} 
                className="h-12 w-12 rounded-md mb-2"
              />
            )}
            <h3 className="text-lg font-medium text-center" data-testid={`text-home-team-${match.id}`}>
              {match.homeTeam}
            </h3>
          </div>
          
          <div className="text-2xl font-bold text-muted-foreground">vs</div>
          
          <div className="flex flex-col items-center flex-1">
            {match.awayTeamLogo && (
              <img 
                src={match.awayTeamLogo} 
                alt={match.awayTeam} 
                className="h-12 w-12 rounded-md mb-2"
              />
            )}
            <h3 className="text-lg font-medium text-center" data-testid={`text-away-team-${match.id}`}>
              {match.awayTeam}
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

        {topPlayers.length > 0 && (
          <div className="pt-2 border-t">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
              {t("match.currentTop3")}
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
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        <div className="flex gap-2 w-full">
          {match.status === "completed" ? (
            <Button 
              className="flex-1" 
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
              className="flex-1" 
              onClick={(e) => {
                e.preventDefault();
                onVoteClick();
              }}
              data-testid={`button-vote-${match.id}`}
            >
              {t("match.voteNow")}
            </Button>
          )}
          <Button 
            variant="outline" 
            data-testid={`button-open-match-${match.id}`}
            onClick={(e) => e.preventDefault()}
          >
            {t("match.openMatch")}
          </Button>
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
