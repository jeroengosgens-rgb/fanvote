import { useQuery } from "@tanstack/react-query";
import { Trophy, Award, Gift } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import type { MatchPrize, MatchLeaderboard } from "@shared/schema";

interface LeaderboardWithUser extends MatchLeaderboard {
  userName: string;
  userEmail?: string;
}

interface PrizeCabinetProps {
  matchId: string;
}

export function PrizeCabinet({ matchId }: PrizeCabinetProps) {
  const { data: prizes = [], isLoading: prizesLoading } = useQuery<MatchPrize[]>({
    queryKey: [`/api/matches/${matchId}/prizes`],
  });

  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery<LeaderboardWithUser[]>({
    queryKey: [`/api/matches/${matchId}/leaderboard`],
  });

  if (prizesLoading || leaderboardLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Prize Cabinet</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">Loading prizes...</div>
        </CardContent>
      </Card>
    );
  }

  const getPositionIcon = (position: number) => {
    if (position === 1) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (position === 2) return <Award className="h-6 w-6 text-gray-400" />;
    if (position === 3) return <Award className="h-6 w-6 text-amber-700" />;
    return <Gift className="h-5 w-5 text-muted-foreground" />;
  };

  const getPositionColor = (position: number) => {
    if (position === 1) return "border-yellow-500/30 bg-yellow-500/5";
    if (position === 2) return "border-gray-400/30 bg-gray-400/5";
    if (position === 3) return "border-amber-700/30 bg-amber-700/5";
    return "border-border";
  };

  return (
    <Card data-testid="prize-cabinet">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Prize Cabinet</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Top 5 participants and their rewards
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {prizes.slice(0, 5).map((prize) => {
            const participant = leaderboard.find(l => l.position === prize.position);
            const isDefault = prize.id.startsWith('default-');

            return (
              <div
                key={prize.id}
                className={`flex items-center gap-4 p-4 rounded-lg border-2 ${getPositionColor(prize.position)}`}
                data-testid={`prize-position-${prize.position}`}
              >
                <div className="flex-shrink-0">
                  {getPositionIcon(prize.position)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-lg">#{prize.position}</span>
                    {participant ? (
                      <>
                        <span className="text-sm font-medium truncate" data-testid={`winner-name-${prize.position}`}>
                          {participant.userName}
                        </span>
                        <span className="text-sm text-muted-foreground ml-auto" data-testid={`winner-points-${prize.position}`}>
                          {participant.points} pts
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground italic" data-testid={`no-winner-${prize.position}`}>
                        No winner yet
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {prize.image && !isDefault && (
                      <img
                        src={prize.image}
                        alt={prize.title}
                        className="h-16 w-16 object-cover rounded border"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className={`font-semibold ${isDefault && prize.position > 1 ? 'text-muted-foreground italic' : ''}`} data-testid={`prize-title-${prize.position}`}>
                        {prize.title}
                      </div>
                      {prize.description && !isDefault && (
                        <div className="text-sm text-muted-foreground mt-1" data-testid={`prize-description-${prize.position}`}>
                          {prize.description}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {leaderboard.length === 0 && (
          <div className="mt-4 text-sm text-center text-muted-foreground py-2 border-t" data-testid="participate-message">
            Be the first to participate and compete for these prizes!
          </div>
        )}

        {leaderboard.length > 0 && leaderboard.length < 5 && (
          <div className="mt-4 text-sm text-center text-muted-foreground">
            {5 - leaderboard.length} more {5 - leaderboard.length === 1 ? 'spot' : 'spots'} available
          </div>
        )}
      </CardContent>
    </Card>
  );
}
