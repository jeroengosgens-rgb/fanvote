import { Trophy, Medal, Award } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Player } from "@shared/schema";

interface PlayerRanking {
  player: Player;
  bestVotes: number;
  secondBestVotes: number;
  thirdBestVotes: number;
  totalPoints: number;
}

interface RankingsLeaderboardProps {
  rankings: PlayerRanking[];
}

export default function RankingsLeaderboard({ rankings }: RankingsLeaderboardProps) {
  const { t } = useLanguage();
  const topThree = rankings.slice(0, 3);
  const rest = rankings.slice(3);

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 0:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 1:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 2:
        return <Award className="h-5 w-5 text-amber-700" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[topThree[1], topThree[0], topThree[2]].map((ranking, visualIndex) => {
          if (!ranking) return null;
          const actualIndex = visualIndex === 0 ? 1 : visualIndex === 1 ? 0 : 2;
          
          return (
            <Card
              key={ranking.player.id}
              className="flex flex-col items-center justify-center p-4"
              data-testid={`card-rank-${actualIndex + 1}`}
            >
              <div className="mb-1.5">{getMedalIcon(actualIndex)}</div>
              <Avatar className="h-12 w-12 mb-2 border-2 border-primary">
                <AvatarImage src={ranking.player.photo || undefined} />
                <AvatarFallback className="text-sm">{ranking.player.name[0]}</AvatarFallback>
              </Avatar>
              <h3 className="font-semibold text-sm text-center mb-0.5" data-testid={`text-player-name-${actualIndex + 1}`}>
                {ranking.player.name}
              </h3>
              <p className="text-xs text-muted-foreground mb-1.5">{ranking.player.position}</p>
              <div className="text-lg font-bold text-primary" data-testid={`text-total-points-${actualIndex + 1}`}>
                {ranking.totalPoints} {t("match.points")}
              </div>
              <div className="text-xs text-muted-foreground">
                {ranking.bestVotes} / {ranking.secondBestVotes} / {ranking.thirdBestVotes}
              </div>
            </Card>
          );
        })}
      </div>

      {rest.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold mb-4">{t("match.fullRankings")}</h3>
          {rest.map((ranking, index) => {
            const position = index + 4;
            return (
              <Card
                key={ranking.player.id}
                className="p-4 hover-elevate"
                data-testid={`card-rank-${position}`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-muted-foreground w-8 text-center">
                    {position}
                  </div>
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={ranking.player.photo || undefined} />
                    <AvatarFallback>{ranking.player.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h4 className="font-semibold" data-testid={`text-player-name-${position}`}>
                      {ranking.player.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">{ranking.player.position}</p>
                  </div>
                  <div className="hidden md:flex gap-2">
                    <Badge variant="outline" className="gap-1">
                      <Trophy className="h-3 w-3" />
                      {ranking.bestVotes}
                    </Badge>
                    <Badge variant="outline" className="gap-1">
                      <Medal className="h-3 w-3" />
                      {ranking.secondBestVotes}
                    </Badge>
                    <Badge variant="outline" className="gap-1">
                      <Award className="h-3 w-3" />
                      {ranking.thirdBestVotes}
                    </Badge>
                  </div>
                  <div className="text-xl font-bold text-primary" data-testid={`text-total-points-${position}`}>
                    {ranking.totalPoints}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
