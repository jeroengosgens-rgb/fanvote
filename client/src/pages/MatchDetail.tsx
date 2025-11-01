import { useRoute, Link } from "wouter";
import { ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import RankingsLeaderboard from "@/components/RankingsLeaderboard";
import SponsorBar from "@/components/SponsorBar";
import blueTeam from "@assets/generated_images/Blue_team_logo_ede428b7.png";
import redTeam from "@assets/generated_images/Red_team_logo_2bcf0e63.png";
import playerPhoto from "@assets/generated_images/Football_player_headshot_96b8b310.png";
import techSponsor from "@assets/generated_images/Tech_sponsor_logo_45c3e6d4.png";
import sportsSponsor from "@assets/generated_images/Sports_brand_logo_159a3076.png";

export default function MatchDetail() {
  const [, params] = useRoute("/match/:id");
  const matchId = params?.id;

  const mockMatch = {
    id: matchId || "1",
    homeTeam: "Blue Tigers",
    awayTeam: "Red Dragons",
    homeTeamLogo: blueTeam,
    awayTeamLogo: redTeam,
    date: "December 15, 2024 - 19:00",
    venue: "National Stadium",
    status: "upcoming",
  };

  const mockSponsors = [
    {
      id: "1",
      matchId: matchId || "1",
      name: "TechCorp",
      logo: techSponsor,
      link: "https://example.com",
    },
    {
      id: "2",
      matchId: matchId || "1",
      name: "SportsGear",
      logo: sportsSponsor,
      link: "https://example.com",
    },
  ];

  const mockRankings = [
    {
      player: {
        id: "1",
        matchId: matchId || "1",
        name: "John Smith",
        position: "Forward",
        team: "home",
        photo: playerPhoto,
      },
      bestVotes: 15,
      secondBestVotes: 8,
      thirdBestVotes: 3,
      totalPoints: 76,
    },
    {
      player: {
        id: "2",
        matchId: matchId || "1",
        name: "Mike Johnson",
        position: "Midfielder",
        team: "away",
        photo: null,
      },
      bestVotes: 12,
      secondBestVotes: 10,
      thirdBestVotes: 5,
      totalPoints: 69,
    },
    {
      player: {
        id: "3",
        matchId: matchId || "1",
        name: "David Lee",
        position: "Defender",
        team: "home",
        photo: playerPhoto,
      },
      bestVotes: 8,
      secondBestVotes: 12,
      thirdBestVotes: 8,
      totalPoints: 60,
    },
    {
      player: {
        id: "4",
        matchId: matchId || "1",
        name: "Alex Martinez",
        position: "Forward",
        team: "away",
        photo: null,
      },
      bestVotes: 5,
      secondBestVotes: 7,
      thirdBestVotes: 10,
      totalPoints: 41,
    },
  ];

  const mockHomePlayers = [
    { id: "h1", name: "John Smith", position: "Forward" },
    { id: "h2", name: "Mike Johnson", position: "Midfielder" },
    { id: "h3", name: "David Lee", position: "Defender" },
    { id: "h4", name: "Chris Brown", position: "Goalkeeper" },
    { id: "h5", name: "Tom Wilson", position: "Forward" },
  ];

  const mockAwayPlayers = [
    { id: "a1", name: "Alex Martinez", position: "Forward" },
    { id: "a2", name: "Carlos Garcia", position: "Midfielder" },
    { id: "a3", name: "Luis Rodriguez", position: "Defender" },
    { id: "a4", name: "Diego Lopez", position: "Goalkeeper" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
          <Link href="/">
            <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              Back to Matches
            </Button>
          </Link>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center">
                <img src={mockMatch.homeTeamLogo} alt={mockMatch.homeTeam} className="h-16 w-16 rounded-md mb-2" />
                <h2 className="text-xl font-bold text-center" data-testid="text-home-team">
                  {mockMatch.homeTeam}
                </h2>
              </div>
              <div className="text-3xl font-bold text-muted-foreground">vs</div>
              <div className="flex flex-col items-center">
                <img src={mockMatch.awayTeamLogo} alt={mockMatch.awayTeam} className="h-16 w-16 rounded-md mb-2" />
                <h2 className="text-xl font-bold text-center" data-testid="text-away-team">
                  {mockMatch.awayTeam}
                </h2>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Badge className="bg-primary text-primary-foreground" data-testid="status-match">
                {mockMatch.status.toUpperCase()}
              </Badge>
              <div className="text-sm text-muted-foreground" data-testid="text-date">
                {mockMatch.date}
              </div>
              <div className="text-sm text-muted-foreground" data-testid="text-venue">
                {mockMatch.venue}
              </div>
            </div>
          </div>
        </div>
      </div>

      <SponsorBar sponsors={mockSponsors} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <Tabs defaultValue="rankings" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="rankings" data-testid="tab-rankings">
              Rankings
            </TabsTrigger>
            <TabsTrigger value="teams" data-testid="tab-teams">
              Teams & Players
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rankings" className="mt-0">
            <RankingsLeaderboard rankings={mockRankings} />
          </TabsContent>

          <TabsContent value="teams" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <img src={mockMatch.homeTeamLogo} alt={mockMatch.homeTeam} className="h-12 w-12 rounded-md" />
                  <div>
                    <h3 className="text-xl font-bold" data-testid="text-home-team-roster">
                      {mockMatch.homeTeam}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{mockHomePlayers.length} Players</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {mockHomePlayers.map((player, index) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`player-home-${index}`}
                    >
                      <div>
                        <div className="font-medium">{player.name}</div>
                        <div className="text-sm text-muted-foreground">{player.position}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <img src={mockMatch.awayTeamLogo} alt={mockMatch.awayTeam} className="h-12 w-12 rounded-md" />
                  <div>
                    <h3 className="text-xl font-bold" data-testid="text-away-team-roster">
                      {mockMatch.awayTeam}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{mockAwayPlayers.length} Players</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {mockAwayPlayers.map((player, index) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`player-away-${index}`}
                    >
                      <div>
                        <div className="font-medium">{player.name}</div>
                        <div className="text-sm text-muted-foreground">{player.position}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
