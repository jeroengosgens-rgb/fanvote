import { useState, useEffect, useCallback } from "react";
import { Plus, Trophy, Users, TrendingUp, Search } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MatchCard from "@/components/MatchCard";
import VoteModal from "@/components/VoteModal";
import PartnersSection from "@/components/PartnersSection";
import Footer from "@/components/Footer";
import HowItWorks from "@/components/HowItWorks";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match } from "@shared/schema";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import blueTeam from "@assets/generated_images/Blue_team_logo_ede428b7.png";
import redTeam from "@assets/generated_images/Red_team_logo_2bcf0e63.png";
import greenTeam from "@assets/generated_images/Green_team_logo_7c0043a9.png";
import orangeTeam from "@assets/generated_images/Orange_team_logo_bf9bb0d1.png";
import playerPhoto from "@assets/generated_images/Football_player_headshot_96b8b310.png";
import heroStadium from "@assets/generated_images/Fans_with_smartphones_watching_match_e10c130d.png";
import heroYouth from "@assets/generated_images/Parents_behind_fence_watching_youth_match_a3d1522d.png";
import trophyBackground from "@assets/stock_images/golden_trophy_award__f63dba17.jpg";
import liveBackground from "@assets/stock_images/live_sports_action_s_6b0f7bf8.jpg";
import globalBackground from "@assets/stock_images/global_world_communi_c0948fde.jpg";

export default function Home() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [voteModalOpen, setVoteModalOpen] = useState(false);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  
  // Hero carousel setup
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5000, stopOnInteraction: false })
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const heroImages = [
    { src: heroYouth, alt: "Youth football match" },
    { src: heroStadium, alt: "Stadium match" }
  ];

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const { data: matches = [], isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"]
  });

  const [matchPlayers, setMatchPlayers] = useState<Record<string, { home: any[]; away: any[] }>>({});
  const [matchTopPlayers, setMatchTopPlayers] = useState<Record<string, Array<{ player: any; points: number; totalPoints: number }>>>({});
  const [matchGoalScorers, setMatchGoalScorers] = useState<Record<string, Array<{ playerName: string; minute: number; team: string; assistPlayerName?: string | null }>>>({});
  const [matchTimelines, setMatchTimelines] = useState<Record<string, any[]>>({});

  // Fetch players for all matches
  useQuery({
    queryKey: ["/api/matches", "players"],
    queryFn: async () => {
      const playersData: Record<string, { home: any[]; away: any[] }> = {};
      const topPlayersData: Record<string, Array<{ player: any; points: number; totalPoints: number }>> = {};
      const goalScorersData: Record<string, Array<{ playerName: string; minute: number; team: string; assistPlayerName?: string | null }>> = {};
      const timelinesData: Record<string, any[]> = {};

      for (const match of matches) {
        try {
          const response = await fetch(`/api/matches/${match.id}`);
          if (response.ok) {
            const data = await response.json();
            playersData[match.id] = {
              home: data.players.filter((p: any) => p.team === "home"),
              away: data.players.filter((p: any) => p.team === "away"),
            };

            // Get rankings to show top 3 players for all matches
            try {
              const rankingsResponse = await fetch(`/api/matches/${match.id}/rankings`);
              if (rankingsResponse.ok) {
                const rankings = await rankingsResponse.json();
                // Only show top 3 if there are votes
                if (rankings.length > 0 && rankings[0].totalPoints > 0) {
                  topPlayersData[match.id] = rankings.slice(0, 3).map((r: any) => ({
                    player: r.player,
                    points: r.totalPoints,
                    totalPoints: r.totalPoints
                  }));
                }
              }
            } catch (error) {
              // No rankings yet, skip
            }

            // Get goal scorers and timeline events
            try {
              const timelineResponse = await fetch(`/api/matches/${match.id}/timeline`);
              if (timelineResponse.ok) {
                const timeline = await timelineResponse.json();
                
                // Store complete timeline
                timelinesData[match.id] = timeline;
                
                // Extract goals for display
                const goals = timeline
                  .filter((event: any) => event.type === "goal" && event.playerName)
                  .map((event: any) => ({
                    playerName: event.playerName,
                    minute: event.minute,
                    team: event.team,
                    assistPlayerName: event.assistPlayerName || null
                  }));
                if (goals.length > 0) {
                  goalScorersData[match.id] = goals;
                }
              }
            } catch (error) {
              // No timeline yet, skip
            }
          }
        } catch (error) {
          console.error(`Failed to fetch players for match ${match.id}`, error);
        }
      }

      setMatchPlayers(playersData);
      setMatchTopPlayers(topPlayersData);
      setMatchGoalScorers(goalScorersData);
      setMatchTimelines(timelinesData);
      return { playersData, topPlayersData, goalScorersData, timelinesData };
    },
    enabled: matches.length > 0,
  });

  const allMatches = matches;

  const filteredMatches = allMatches.filter((match) => {
    // Filter by status
    const matchesStatus = filter === "all" || match.status === filter;
    
    // Filter by search query (homeTeam or awayTeam)
    const matchesSearch = searchQuery === "" || 
      match.homeTeam.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.awayTeam.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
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
        {/* Hero Image Carousel */}
        <div className="absolute inset-0 overflow-hidden" ref={emblaRef}>
          <div className="flex h-full">
            {heroImages.map((image, index) => (
              <div key={index} className="relative flex-[0_0_100%] min-w-0">
                <div 
                  className="absolute inset-0 opacity-60"
                  style={{
                    backgroundImage: `url(${image.src})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        
        {/* Subtle dark gradient for text readability */}
        <div 
          className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/40"
        />
        
        {/* Carousel indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              className={`h-2 rounded-full transition-all ${
                index === selectedIndex 
                  ? 'w-8 bg-white' 
                  : 'w-2 bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Go to slide ${index + 1}`}
              data-testid={`hero-indicator-${index}`}
            />
          ))}
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24">
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="space-y-4">
              <div className="inline-block">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-1 w-12 bg-white rounded-full" />
                  <span className="text-xl font-bold tracking-wider text-white uppercase">BestPlayer Platform</span>
                  <div className="h-1 w-12 bg-white rounded-full" />
                </div>
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight" data-testid="text-hero-title">
                <span className="block">{t("hero.voteFor")}</span>
                <span className="block bg-gradient-to-r from-white to-[#00A8E8] bg-clip-text text-transparent">
                  {t("hero.bestPlayers")}
                </span>
              </h1>
              
              <p className="text-lg md:text-xl opacity-90 max-w-3xl mx-auto leading-relaxed" data-testid="text-hero-description">
                {t("hero.description")}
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
                  <div className="text-2xl font-bold mb-1">{t("hero.top3")}</div>
                  <div className="text-sm opacity-90">{t("hero.voteForFavorites")}</div>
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
                  <div className="text-2xl font-bold mb-1">{t("status.live")}</div>
                  <div className="text-sm opacity-90">{t("hero.realtimeRankings")}</div>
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
                  <div className="text-2xl font-bold mb-1">{t("hero.global")}</div>
                  <div className="text-sm opacity-90">{t("hero.globalCommunity")}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      <HowItWorks />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-primary" />
            <Input
              type="text"
              placeholder={t("match.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 h-14 text-lg border-2 border-primary/30 focus:border-primary shadow-lg shadow-primary/10 rounded-xl"
              data-testid="input-search-matches"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-grid">
              <TabsTrigger value="all" data-testid="tab-all">
                {t("filter.all")}
              </TabsTrigger>
              <TabsTrigger value="live" data-testid="tab-live">
                {t("status.live")}
              </TabsTrigger>
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                {t("status.upcoming")}
              </TabsTrigger>
              <TabsTrigger value="completed" data-testid="tab-completed">
                {t("status.completed")}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Link href="/add-match">
            <Button className="gap-2 w-full md:w-auto" data-testid="button-add-match">
              <Plus className="h-4 w-4" />
              {t("match.addMatch")}
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t("common.loading")}</p>
          </div>
        ) : filter === "all" ? (
          <>
            {/* Live Wedstrijden */}
            {filteredMatches.filter(m => m.status === "live").length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2" data-testid="heading-live-matches">
                  <div className="h-3 w-3 bg-destructive rounded-full animate-pulse" />
                  {t("match.liveMatches")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMatches.filter(m => m.status === "live").map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      playerCount={(matchPlayers[match.id]?.home.length || 0) + (matchPlayers[match.id]?.away.length || 0)}
                      topPlayers={matchTopPlayers[match.id] || []}
                      goalScorers={matchGoalScorers[match.id] || []}
                      rankings={matchTopPlayers[match.id] || []}
                      timelineEvents={matchTimelines[match.id] || []}
                      onVoteClick={() => handleVoteClick(match.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Binnenkort */}
            {filteredMatches.filter(m => m.status === "upcoming").length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4" data-testid="heading-upcoming-matches">
                  {t("match.upcomingMatches")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMatches.filter(m => m.status === "upcoming").map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      playerCount={(matchPlayers[match.id]?.home.length || 0) + (matchPlayers[match.id]?.away.length || 0)}
                      topPlayers={matchTopPlayers[match.id] || []}
                      goalScorers={matchGoalScorers[match.id] || []}
                      rankings={matchTopPlayers[match.id] || []}
                      timelineEvents={matchTimelines[match.id] || []}
                      onVoteClick={() => handleVoteClick(match.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Afgelopen Wedstrijden */}
            {filteredMatches.filter(m => m.status === "completed").length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4" data-testid="heading-completed-matches">
                  {t("match.completedMatches")}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMatches.filter(m => m.status === "completed").map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      playerCount={(matchPlayers[match.id]?.home.length || 0) + (matchPlayers[match.id]?.away.length || 0)}
                      topPlayers={matchTopPlayers[match.id] || []}
                      goalScorers={matchGoalScorers[match.id] || []}
                      rankings={matchTopPlayers[match.id] || []}
                      timelineEvents={matchTimelines[match.id] || []}
                      onVoteClick={() => handleVoteClick(match.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredMatches.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground" data-testid="text-no-matches">
                  {t("match.noMatches")}
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  playerCount={(matchPlayers[match.id]?.home.length || 0) + (matchPlayers[match.id]?.away.length || 0)}
                  topPlayers={matchTopPlayers[match.id] || []}
                  goalScorers={matchGoalScorers[match.id] || []}
                  rankings={matchTopPlayers[match.id] || []}
                  onVoteClick={() => handleVoteClick(match.id)}
                />
              ))}
            </div>

            {filteredMatches.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground" data-testid="text-no-matches">
                  {t("match.noMatchesFilter")}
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

      <PartnersSection />
      <Footer />
    </div>
  );
}
