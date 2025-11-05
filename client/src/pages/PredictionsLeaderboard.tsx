import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Trophy, Target, TrendingUp, Medal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface LeaderboardEntry {
  points: number;
  correct: number;
  total: number;
  user: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export default function PredictionsLeaderboard() {
  const { data: leaderboard = [], isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/predictions/leaderboard"],
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const getMedalColor = (rank: number) => {
    if (rank === 1) return "text-yellow-500";
    if (rank === 2) return "text-gray-400";
    if (rank === 3) return "text-amber-700";
    return "text-muted-foreground";
  };

  const getRankBadgeVariant = (rank: number): "default" | "secondary" | "outline" => {
    if (rank === 1) return "default";
    if (rank === 2) return "secondary";
    return "outline";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Trophy className="h-8 w-8 text-primary" />
              Predictions Leaderboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Top predictors based on match predictions accuracy
            </p>
          </div>
        </div>

        {/* Points System Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5" />
              How Points Work
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div>
                <div className="font-semibold text-primary">6 points</div>
                <div className="text-muted-foreground">Exact final score</div>
              </div>
              <div>
                <div className="font-semibold text-primary">5 points</div>
                <div className="text-muted-foreground">First goal scorer</div>
              </div>
              <div>
                <div className="font-semibold text-primary">4 points</div>
                <div className="text-muted-foreground">Exact halftime score</div>
              </div>
              <div>
                <div className="font-semibold text-primary">3 points</div>
                <div className="text-muted-foreground">First goal minute (±5min)</div>
              </div>
              <div>
                <div className="font-semibold text-primary">2 points</div>
                <div className="text-muted-foreground">First scoring team</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Top Predictors
              {leaderboard.length > 0 && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({leaderboard.length} {leaderboard.length === 1 ? "fan" : "fans"})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Loading leaderboard...
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No predictions yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Be the first to make match predictions!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const accuracy = entry.total > 0 ? Math.round((entry.correct / (entry.total * 5)) * 100) : 0;

                  return (
                    <div
                      key={entry.user.id}
                      className={`flex items-center gap-4 p-4 rounded-lg border ${
                        rank <= 3 ? "bg-gradient-to-r from-primary/5 to-transparent" : ""
                      }`}
                      data-testid={`leaderboard-entry-${rank}`}
                    >
                      {/* Rank */}
                      <div className="flex items-center justify-center w-12">
                        {rank <= 3 ? (
                          <Medal className={`h-8 w-8 ${getMedalColor(rank)}`} />
                        ) : (
                          <Badge variant={getRankBadgeVariant(rank)}>#{rank}</Badge>
                        )}
                      </div>

                      {/* User Avatar */}
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {getInitials(entry.user.firstName, entry.user.lastName)}
                        </AvatarFallback>
                      </Avatar>

                      {/* User Info */}
                      <div className="flex-1">
                        <div className="font-semibold" data-testid={`text-user-name-${rank}`}>
                          {entry.user.firstName} {entry.user.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {entry.correct} correct of {entry.total * 5} predictions ({accuracy}%)
                        </div>
                      </div>

                      {/* Points */}
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary" data-testid={`text-points-${rank}`}>
                          {entry.points}
                        </div>
                        <div className="text-xs text-muted-foreground">points</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
