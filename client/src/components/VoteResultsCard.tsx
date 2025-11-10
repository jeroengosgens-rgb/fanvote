import { useQuery } from "@tanstack/react-query";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { Trophy, ChevronDown, Medal, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Match, Player } from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";

interface VoteResults {
  match: Match;
  winner: Player & { points: number };
  secondPlace: Player & { points: number };
  thirdPlace: Player & { points: number };
  sponsor: any | null;
}

interface VoteResultsCardProps {
  match: Match;
  open?: boolean;
}

export default function VoteResultsCard({ match, open }: VoteResultsCardProps) {
  const { t } = useLanguage();

  const { data: results, isLoading } = useQuery<VoteResults>({
    queryKey: ["/api/matches", match.id, "results"],
    enabled: true,
  });

  if (isLoading) {
    return (
      <Collapsible open={open} data-testid="collapsible-vote-results">
        <CollapsibleTrigger className="w-full" data-testid="toggle-vote-results">
          <div className="flex items-center justify-between w-full p-4 bg-card border rounded-lg hover-elevate active-elevate-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">{t("vote.resultsTitle")}</h2>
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

  if (!results) {
    return null;
  }

  const topPlayers = [
    { player: results.winner, rank: 1, icon: <Trophy className="h-6 w-6 text-amber-500" /> },
    { player: results.secondPlace, rank: 2, icon: <Medal className="h-6 w-6 text-gray-400" /> },
    { player: results.thirdPlace, rank: 3, icon: <Medal className="h-6 w-6 text-amber-700" /> },
  ];

  return (
    <Collapsible defaultOpen data-testid="collapsible-vote-results">
      <CollapsibleTrigger className="w-full" data-testid="toggle-vote-results">
        <div className="flex items-center justify-between w-full p-4 bg-card border rounded-lg hover-elevate active-elevate-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">{t("vote.resultsTitle")}</h2>
          </div>
          <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            {t("vote.topPlayers")}
          </h3>
          
          <div className="space-y-3">
            {topPlayers.map(({ player, rank, icon }) => (
              <Card key={player.id} className="p-4" data-testid={`vote-result-${rank}`}>
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center">
                    {icon}
                  </div>
                  
                  <div className="flex items-center gap-3 flex-1">
                    <Avatar className="h-12 w-12" data-testid={`player-avatar-${rank}`}>
                      {player.photo && <AvatarImage src={player.photo} alt={player.name} />}
                      <AvatarFallback>{player.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <p className="font-bold text-lg" data-testid={`player-name-${rank}`}>{player.name}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline" className="text-xs" data-testid={`player-position-${rank}`}>
                          {player.position}
                        </Badge>
                        <Badge variant="outline" className="text-xs" data-testid={`player-jersey-${rank}`}>
                          #{player.jerseyNumber}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary" data-testid={`player-points-${rank}`}>
                        {player.points}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t("match.points")}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
