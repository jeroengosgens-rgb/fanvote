import { useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MatchCard from "@/components/MatchCard";
import VoteModal from "@/components/VoteModal";
import type { Match } from "@shared/schema";
import blueTeam from "@assets/generated_images/Blue_team_logo_ede428b7.png";
import redTeam from "@assets/generated_images/Red_team_logo_2bcf0e63.png";
import greenTeam from "@assets/generated_images/Green_team_logo_7c0043a9.png";
import orangeTeam from "@assets/generated_images/Orange_team_logo_bf9bb0d1.png";
import playerPhoto from "@assets/generated_images/Football_player_headshot_96b8b310.png";

export default function Home() {
  const [filter, setFilter] = useState("all");
  const [voteModalOpen, setVoteModalOpen] = useState(false);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  const { data: matches = [], isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"]
  });

  const mockMatches = [
    {
      id: "1",
      homeTeam: "Blue Tigers",
      awayTeam: "Red Dragons",
      homeTeamLogo: blueTeam,
      awayTeamLogo: redTeam,
      date: "December 15, 2024 - 19:00",
      venue: "National Stadium",
      status: "upcoming",
    },
    {
      id: "2",
      homeTeam: "Green Eagles",
      awayTeam: "Orange Lions",
      homeTeamLogo: greenTeam,
      awayTeamLogo: orangeTeam,
      date: "December 14, 2024 - 20:30",
      venue: "City Arena",
      status: "live",
    },
    {
      id: "3",
      homeTeam: "Red Dragons",
      awayTeam: "Green Eagles",
      homeTeamLogo: redTeam,
      awayTeamLogo: greenTeam,
      date: "December 10, 2024 - 18:00",
      venue: "Central Stadium",
      status: "completed",
    },
  ];

  const mockPlayers = {
    "1": {
      home: [
        { id: "h1", matchId: "1", name: "John Smith", position: "Forward", team: "home", photo: playerPhoto },
        { id: "h2", matchId: "1", name: "Mike Johnson", position: "Midfielder", team: "home", photo: null },
        { id: "h3", matchId: "1", name: "David Lee", position: "Defender", team: "home", photo: playerPhoto },
        { id: "h4", matchId: "1", name: "Chris Brown", position: "Goalkeeper", team: "home", photo: null },
      ],
      away: [
        { id: "a1", matchId: "1", name: "Alex Martinez", position: "Forward", team: "away", photo: playerPhoto },
        { id: "a2", matchId: "1", name: "Carlos Garcia", position: "Midfielder", team: "away", photo: null },
        { id: "a3", matchId: "1", name: "Luis Rodriguez", position: "Defender", team: "away", photo: playerPhoto },
      ],
    },
  };

  const mockTopPlayers: Record<string, Array<{ player: any; points: number }>> = {
    "2": [
      {
        player: { id: "p1", matchId: "2", name: "Tom Wilson", position: "Forward", team: "home", photo: null },
        points: 52,
      },
      {
        player: { id: "p2", matchId: "2", name: "Pablo Hernandez", position: "Midfielder", team: "away", photo: null },
        points: 41,
      },
      {
        player: { id: "p3", matchId: "2", name: "James Davis", position: "Defender", team: "home", photo: null },
        points: 35,
      },
    ],
    "3": [
      {
        player: { id: "p4", matchId: "3", name: "Diego Lopez", position: "Forward", team: "home", photo: playerPhoto },
        points: 89,
      },
      {
        player: { id: "p5", matchId: "3", name: "Roberto Silva", position: "Midfielder", team: "away", photo: null },
        points: 76,
      },
      {
        player: { id: "p6", matchId: "3", name: "Andre Costa", position: "Defender", team: "away", photo: playerPhoto },
        points: 63,
      },
    ],
  };

  // Combine real matches with mock matches for now
  const allMatches = [...matches, ...mockMatches];

  const filteredMatches = allMatches.filter((match) => {
    if (filter === "all") return true;
    return match.status === filter;
  });

  const handleVoteClick = (matchId: string) => {
    setSelectedMatchId(matchId);
    setVoteModalOpen(true);
  };

  const handleSubmitVote = (bestId: string, secondBestId: string, thirdBestId: string) => {
    console.log("Vote submitted:", { bestId, secondBestId, thirdBestId });
  };

  const selectedMatch = allMatches.find((m) => m.id === selectedMatchId);
  const selectedPlayers = selectedMatchId ? mockPlayers[selectedMatchId as keyof typeof mockPlayers] : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <h1 className="text-4xl font-bold mb-4" data-testid="text-hero-title">
            Vote for the Best Players
          </h1>
          <p className="text-lg opacity-90 max-w-2xl" data-testid="text-hero-description">
            Share your opinion on the top performers in every match. Select your top 3 players and see
            real-time rankings updated by fans worldwide.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-grid">
              <TabsTrigger value="all" data-testid="tab-all">
                All
              </TabsTrigger>
              <TabsTrigger value="live" data-testid="tab-live">
                Live
              </TabsTrigger>
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                Upcoming
              </TabsTrigger>
              <TabsTrigger value="completed" data-testid="tab-completed">
                Past
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Link href="/add-match">
            <Button className="gap-2 w-full md:w-auto" data-testid="button-add-match">
              <Plus className="h-4 w-4" />
              Add Match
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading matches...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  playerCount={match.id === "1" ? 7 : match.id === "2" ? 18 : 22}
                  topPlayers={mockTopPlayers[match.id]}
                  onVoteClick={() => handleVoteClick(match.id)}
                />
              ))}
            </div>

            {filteredMatches.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground" data-testid="text-no-matches">
                  No matches found for this filter.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {selectedMatch && selectedPlayers && (
        <VoteModal
          open={voteModalOpen}
          onClose={() => setVoteModalOpen(false)}
          homeTeam={selectedMatch.homeTeam}
          awayTeam={selectedMatch.awayTeam}
          homePlayers={selectedPlayers.home}
          awayPlayers={selectedPlayers.away}
          onSubmitVote={handleSubmitVote}
        />
      )}
    </div>
  );
}
