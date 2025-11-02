import { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Users, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ShareButton } from "@/components/ShareButton";
import { FollowButton } from "@/components/FollowButton";
import { ReactionBar } from "@/components/ReactionBar";
import { CommentSection } from "@/components/CommentSection";
import RankingsLeaderboard from "@/components/RankingsLeaderboard";
import SponsorBar from "@/components/SponsorBar";
import VoteModal from "@/components/VoteModal";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player, Sponsor } from "@shared/schema";

export default function MatchDetail() {
  const { t } = useLanguage();
  const [, params] = useRoute("/match/:id");
  const matchId = params?.id;
  const [voteModalOpen, setVoteModalOpen] = useState(false);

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
  const homePlayers = players.filter((p: Player) => p.team === "home");
  const awayPlayers = players.filter((p: Player) => p.team === "away");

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

    return response.json();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
          <Link href="/">
            <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              {t("common.backToMatches")}
            </Button>
          </Link>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center">
                {match.homeTeamLogo && <img src={match.homeTeamLogo} alt={match.homeTeam} className="h-16 w-16 rounded-md mb-2 object-cover" />}
                <h2 className="text-xl font-bold text-center" data-testid="text-home-team">
                  {match.homeTeam}
                </h2>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">vs</div>
              <div className="flex flex-col items-center">
                {match.awayTeamLogo && <img src={match.awayTeamLogo} alt={match.awayTeam} className="h-16 w-16 rounded-md mb-2 object-cover" />}
                <h2 className="text-xl font-bold text-center" data-testid="text-away-team">
                  {match.awayTeam}
                </h2>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Badge className="bg-primary text-primary-foreground" data-testid="status-match">
                {t(`status.${match.status}`)}
              </Badge>
              <div className="text-sm text-muted-foreground" data-testid="text-date">
                {match.matchDateTime ? new Date(match.matchDateTime).toLocaleString(undefined, {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : match.date}
              </div>
              <div className="text-sm text-muted-foreground" data-testid="text-venue">
                {match.venue}
              </div>
              <div className="flex gap-2 mt-2">
                <Button 
                  onClick={() => setVoteModalOpen(true)}
                  className="flex-1"
                  data-testid={`button-vote-${matchId}`}
                >
                  {t("match.voteNow")}
                </Button>
                <FollowButton matchId={match.id} showCount={false} variant="outline" size="icon" />
                <ShareButton 
                  matchId={match.id}
                  homeTeam={match.homeTeam}
                  awayTeam={match.awayTeam}
                  date={match.date}
                  variant="outline"
                  size="icon"
                />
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

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="mb-6 flex items-center gap-2">
          <ReactionBar matchId={match.id} />
        </div>

        <Tabs defaultValue="rankings" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="rankings" data-testid="tab-rankings">
              {t("match.rankings")}
            </TabsTrigger>
            <TabsTrigger value="teams" data-testid="tab-teams">
              {t("match.teams")}
            </TabsTrigger>
            <TabsTrigger value="comments" data-testid="tab-comments">
              {t("match.comments")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rankings" className="mt-0">
            {rankings && rankings.length > 0 ? (
              <RankingsLeaderboard rankings={rankings} />
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">{t("match.noVotes")}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="teams" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  {match.homeTeamLogo && <img src={match.homeTeamLogo} alt={match.homeTeam} className="h-12 w-12 rounded-md object-cover" />}
                  <div>
                    <h3 className="text-xl font-bold" data-testid="text-home-team-roster">
                      {match.homeTeam}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{homePlayers.length} {t("match.players")}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {homePlayers.map((player, index) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`player-home-${index}`}
                    >
                      <div className="flex-1">
                        <div className="font-medium flex items-center gap-2">
                          {player.jerseyNumber && (
                            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-primary/10 text-primary rounded text-xs font-bold">
                              {player.jerseyNumber}
                            </span>
                          )}
                          <span>{player.name}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{player.position}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  {match.awayTeamLogo && <img src={match.awayTeamLogo} alt={match.awayTeam} className="h-12 w-12 rounded-md object-cover" />}
                  <div>
                    <h3 className="text-xl font-bold" data-testid="text-away-team-roster">
                      {match.awayTeam}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{awayPlayers.length} {t("match.players")}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {awayPlayers.map((player, index) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`player-away-${index}`}
                    >
                      <div className="flex-1">
                        <div className="font-medium flex items-center gap-2">
                          {player.jerseyNumber && (
                            <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-primary/10 text-primary rounded text-xs font-bold">
                              {player.jerseyNumber}
                            </span>
                          )}
                          <span>{player.name}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{player.position}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="comments" className="mt-0">
            <CommentSection matchId={match.id} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
