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

  const [matchPlayers, setMatchPlayers] = useState<Record<string, { home: any[]; away: any[] }>>({});
  const [matchTopPlayers, setMatchTopPlayers] = useState<Record<string, Array<{ player: any; points: number }>>>({});

  // Fetch players for all matches
  useQuery({
    queryKey: ["/api/matches", "players"],
    queryFn: async () => {
      const playersData: Record<string, { home: any[]; away: any[] }> = {};
      const topPlayersData: Record<string, Array<{ player: any; points: number }>> = {};

      for (const match of matches) {
        try {
          const response = await fetch(`/api/matches/${match.id}`);
          if (response.ok) {
            const data = await response.json();
            playersData[match.id] = {
              home: data.players.filter((p: any) => p.team === "home"),
              away: data.players.filter((p: any) => p.team === "away"),
            };

            // Get results to show top players
            if (match.status === "live" || match.status === "completed") {
              try {
                const resultsResponse = await fetch(`/api/matches/${match.id}/results`);
                if (resultsResponse.ok) {
                  const results = await resultsResponse.json();
                  topPlayersData[match.id] = [
                    { player: results.winner, points: results.winner.points },
                    { player: results.secondPlace, points: results.secondPlace.points },
                    { player: results.thirdPlace, points: results.thirdPlace.points },
                  ];
                }
              } catch (error) {
                // No results yet, skip
              }
            }
          }
        } catch (error) {
          console.error(`Failed to fetch players for match ${match.id}`, error);
        }
      }

      setMatchPlayers(playersData);
      setMatchTopPlayers(topPlayersData);
      return { playersData, topPlayersData };
    },
    enabled: matches.length > 0,
  });

  const allMatches = matches;

  const filteredMatches = allMatches.filter((match) => {
    if (filter === "all") return true;
    return match.status === filter;
  });

  const handleVoteClick = (matchId: string) => {
    setSelectedMatchId(matchId);
    setVoteModalOpen(true);
  };

  const handleSubmitVote = async (bestId: string, secondBestId: string, thirdBestId: string) => {
    if (!selectedMatchId) return;

    try {
      // Get or create session ID
      let sessionId = localStorage.getItem("sessionId");
      if (!sessionId) {
        sessionId = crypto.randomUUID();
        localStorage.setItem("sessionId", sessionId);
      }

      const response = await fetch(`/api/matches/${selectedMatchId}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          bestPlayerId: bestId,
          secondBestPlayerId: secondBestId,
          thirdBestPlayerId: thirdBestId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit vote");
      }

      console.log("Vote submitted successfully");
    } catch (error) {
      console.error("Error submitting vote:", error);
      throw error;
    }
  };

  const selectedMatch = allMatches.find((m) => m.id === selectedMatchId);
  const selectedPlayers = selectedMatchId ? matchPlayers[selectedMatchId] : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#003566] via-[#005a9c] to-[#00A8E8] text-white">
        <div 
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: `url(${heroBackground})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        {/* Spotlight on player to make contours visible */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at 25% 50%, transparent 0%, transparent 30%, rgba(0, 53, 102, 0.7) 60%, rgba(0, 53, 102, 0.9) 100%)',
          }}
        />
        
        {/* Animated Neon Player Outline - positioned over the background player */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg 
            viewBox="0 0 1920 1080" 
            className="w-full h-full"
            preserveAspectRatio="xMidYMid slice"
            style={{ filter: 'drop-shadow(0 0 12px rgba(34, 211, 238, 0.8))' }}
          >
            <defs>
              <linearGradient id="neonGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#22d3ee', stopOpacity: 1 }}>
                  <animate attributeName="stop-color" values="#22d3ee; #3b82f6; #a855f7; #22d3ee" dur="4s" repeatCount="indefinite" />
                </stop>
                <stop offset="50%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }}>
                  <animate attributeName="stop-color" values="#3b82f6; #a855f7; #22d3ee; #3b82f6" dur="4s" repeatCount="indefinite" />
                </stop>
                <stop offset="100%" style={{ stopColor: '#a855f7', stopOpacity: 1 }}>
                  <animate attributeName="stop-color" values="#a855f7; #22d3ee; #3b82f6; #a855f7" dur="4s" repeatCount="indefinite" />
                </stop>
              </linearGradient>
            </defs>
            
            {/* Player #10 contour - back view with raised right arm */}
            <path
              d="M 450 180
                 Q 460 170 480 165
                 Q 500 160 520 165
                 Q 540 170 550 180
                 L 565 210
                 Q 570 230 575 250
                 L 590 300
                 L 600 330
                 L 605 340
                 Q 600 345 590 340
                 L 575 325
                 L 560 315
                 L 550 310
                 L 545 330
                 L 550 380
                 L 560 480
                 Q 565 540 570 600
                 L 575 720
                 Q 577 800 580 900
                 L 582 1000
                 M 550 180
                 L 540 210
                 Q 535 230 530 250
                 L 515 300
                 L 505 330
                 L 500 340
                 Q 505 345 515 340
                 L 530 325
                 L 545 315
                 L 425 310
                 L 410 325
                 L 395 340
                 Q 390 345 385 340
                 L 380 330
                 L 375 300
                 L 360 250
                 Q 355 230 350 210
                 L 340 180
                 Q 350 170 370 165
                 Q 390 160 410 165
                 Q 430 170 440 180
                 M 385 330
                 L 380 380
                 L 370 480
                 Q 365 540 360 600
                 L 355 720
                 Q 353 800 350 900
                 L 348 1000"
              fill="none"
              stroke="url(#neonGradient1)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            >
              <animate
                attributeName="stroke-dasharray"
                values="0 3000; 3000 0; 0 3000"
                dur="10s"
                repeatCount="indefinite"
              />
            </path>
            
            {/* Number 10 accent glow */}
            <ellipse
              cx="465"
              cy="450"
              rx="60"
              ry="80"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="3"
              opacity="0.4"
            >
              <animate
                attributeName="opacity"
                values="0.2; 0.6; 0.2"
                dur="3s"
                repeatCount="indefinite"
              />
            </ellipse>
          </svg>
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
                  playerCount={(matchPlayers[match.id]?.home.length || 0) + (matchPlayers[match.id]?.away.length || 0)}
                  topPlayers={matchTopPlayers[match.id] || []}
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

      {selectedMatch && selectedMatchId && (
        <VoteModal
          open={voteModalOpen}
          onClose={() => setVoteModalOpen(false)}
          matchId={selectedMatchId}
          homeTeam={selectedMatch.homeTeam}
          awayTeam={selectedMatch.awayTeam}
          onSubmitVote={handleSubmitVote}
        />
      )}
    </div>
  );
}
