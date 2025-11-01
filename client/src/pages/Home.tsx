import { useState } from "react";
import { Plus, Trophy, Users, TrendingUp } from "lucide-react";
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
import heroBackground from "@assets/stock_images/football_players_cel_f4971be5.jpg";
import trophyBackground from "@assets/stock_images/golden_trophy_award__f63dba17.jpg";
import liveBackground from "@assets/stock_images/live_sports_action_s_6b0f7bf8.jpg";
import globalBackground from "@assets/stock_images/global_world_communi_c0948fde.jpg";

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
      <div className="relative overflow-hidden bg-gradient-to-br from-[#003566] via-[#005a9c] to-[#00A8E8] text-white">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${heroBackground})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#003566]/80 via-[#003566]/50 to-[#003566]/80" />
        
        {/* Animated Neon Lines */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-neon-line-horizontal" 
               style={{ boxShadow: '0 0 20px rgba(34, 211, 238, 0.6)' }} />
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-neon-line-horizontal-reverse" 
               style={{ boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)' }} />
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-purple-500 to-transparent animate-neon-line-vertical" 
               style={{ boxShadow: '0 0 20px rgba(168, 85, 247, 0.6)' }} />
          <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-cyan-500 to-transparent animate-neon-line-vertical-reverse" 
               style={{ boxShadow: '0 0 20px rgba(6, 182, 212, 0.6)' }} />
          
          {/* Corner decorative elements */}
          <div className="absolute top-4 left-4 w-16 h-16 border-t-2 border-l-2 border-cyan-400 animate-neon-pulse" 
               style={{ boxShadow: '0 0 15px rgba(34, 211, 238, 0.5)' }} />
          <div className="absolute top-4 right-4 w-16 h-16 border-t-2 border-r-2 border-purple-400 animate-neon-pulse" 
               style={{ boxShadow: '0 0 15px rgba(168, 85, 247, 0.5)', animationDelay: '0.5s' }} />
          <div className="absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-blue-400 animate-neon-pulse" 
               style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.5)', animationDelay: '1s' }} />
          <div className="absolute bottom-4 right-4 w-16 h-16 border-b-2 border-r-2 border-cyan-500 animate-neon-pulse" 
               style={{ boxShadow: '0 0 15px rgba(6, 182, 212, 0.5)', animationDelay: '1.5s' }} />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24">
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="space-y-4">
              <div className="inline-block">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-1 w-12 bg-[#00A8E8] rounded-full" />
                  <span className="text-sm font-semibold tracking-wider text-[#00A8E8] uppercase">BestPlayer Platform</span>
                  <div className="h-1 w-12 bg-[#00A8E8] rounded-full" />
                </div>
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight" data-testid="text-hero-title">
                <span className="block">Stem op de</span>
                <span className="block bg-gradient-to-r from-white to-[#00A8E8] bg-clip-text text-transparent">
                  Beste Spelers
                </span>
              </h1>
              
              <p className="text-lg md:text-xl opacity-90 max-w-3xl mx-auto leading-relaxed" data-testid="text-hero-description">
                Deel jouw mening over de beste spelers van elke wedstrijd. Kies je top 3 spelers en bekijk
                real-time rankings bijgewerkt door fans wereldwijd.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-8">
              <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-amber-500/20 via-yellow-500/15 to-orange-500/20 rounded-lg p-6 border border-amber-400/30 hover-elevate group">
                <div 
                  className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity"
                  style={{
                    backgroundImage: `url(${trophyBackground})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-amber-900/40 to-transparent" />
                <div className="relative">
                  <Trophy className="h-8 w-8 text-amber-300 mb-3 mx-auto drop-shadow-lg" />
                  <div className="text-2xl font-bold mb-1">Top 3</div>
                  <div className="text-sm opacity-90">Vote voor je favorieten</div>
                </div>
              </div>
              
              <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-red-500/20 via-pink-500/15 to-rose-500/20 rounded-lg p-6 border border-red-400/30 hover-elevate group">
                <div 
                  className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity"
                  style={{
                    backgroundImage: `url(${liveBackground})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-red-900/40 to-transparent" />
                <div className="relative">
                  <Users className="h-8 w-8 text-red-300 mb-3 mx-auto drop-shadow-lg" />
                  <div className="text-2xl font-bold mb-1">Live</div>
                  <div className="text-sm opacity-90">Real-time rankings</div>
                </div>
              </div>
              
              <div className="relative overflow-hidden backdrop-blur-md bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-cyan-500/20 rounded-lg p-6 border border-emerald-400/30 hover-elevate group">
                <div 
                  className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity"
                  style={{
                    backgroundImage: `url(${globalBackground})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 to-transparent" />
                <div className="relative">
                  <TrendingUp className="h-8 w-8 text-emerald-300 mb-3 mx-auto drop-shadow-lg" />
                  <div className="text-2xl font-bold mb-1">Global</div>
                  <div className="text-sm opacity-90">Wereldwijde community</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-grid">
              <TabsTrigger value="all" data-testid="tab-all">
                Alle
              </TabsTrigger>
              <TabsTrigger value="live" data-testid="tab-live">
                Live
              </TabsTrigger>
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                Binnenkort
              </TabsTrigger>
              <TabsTrigger value="completed" data-testid="tab-completed">
                Afgelopen
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Link href="/add-match">
            <Button className="gap-2 w-full md:w-auto" data-testid="button-add-match">
              <Plus className="h-4 w-4" />
              Wedstrijd Toevoegen
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Wedstrijden laden...</p>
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
                  Geen wedstrijden gevonden voor dit filter.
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
