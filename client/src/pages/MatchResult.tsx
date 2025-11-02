import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player, Sponsor } from "@shared/schema";

interface MatchResultData {
  match: Match;
  winner: Player & { points: number };
  secondPlace: Player & { points: number };
  thirdPlace: Player & { points: number };
  sponsor: Sponsor | null;
}

export default function MatchResult() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery<MatchResultData>({
    queryKey: ["/api/matches", id, "results"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-lg">{t("common.loading")}</div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-lg">{t("match.noResults")}</div>
        </div>
      </div>
    );
  }

  const { match, winner, secondPlace, thirdPlace, sponsor } = data;

  return (
    <div className="min-h-screen bg-background">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#003566] via-[#005a9c] to-[#00A8E8] min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-6xl">
            <div className="mb-8 text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4" data-testid="text-result-title">
                {t("match.playerOfMatch").toUpperCase()}
              </h1>
              <p className="text-lg text-white/80" data-testid="text-match-info">
                {match.homeTeam} vs {match.awayTeam}
              </p>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="p-8 md:p-12 flex flex-col justify-center">
                  <div className="mb-6">
                    <span className="inline-block px-4 py-2 bg-[#00A8E8] text-white text-sm font-bold uppercase tracking-wider rounded-md" data-testid="text-winner-badge">
                      {t("match.winner")}
                    </span>
                  </div>

                  <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-4 leading-tight" data-testid="text-winner-name">
                    {winner.name}
                  </h2>

                  <div className="flex items-center gap-3 text-xl md:text-2xl text-gray-600 mb-8">
                    <span className="font-bold text-[#00A8E8]" data-testid="text-winner-points">
                      {winner.points} {t("match.points")}
                    </span>
                    <span className="text-gray-400">|</span>
                    <span data-testid="text-winner-position">{winner.position}</span>
                  </div>

                  <Button 
                    variant="default" 
                    className="w-fit bg-red-500 hover:bg-red-600 text-white"
                    data-testid="button-share"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    {t("common.share")}
                  </Button>

                  <div className="mt-8 pt-8 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-500 mb-1">{t("match.secondPlace")}</div>
                        <div className="font-semibold text-gray-900" data-testid="text-second-place">
                          {secondPlace.name}
                        </div>
                        <div className="text-sm text-gray-600" data-testid="text-second-points">
                          {secondPlace.points} {t("match.points")}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 mb-1">{t("match.thirdPlace")}</div>
                        <div className="font-semibold text-gray-900" data-testid="text-third-place">
                          {thirdPlace.name}
                        </div>
                        <div className="text-sm text-gray-600" data-testid="text-third-points">
                          {thirdPlace.points} {t("match.points")}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-8">
                  {winner.photo ? (
                    <img
                      src={winner.photo}
                      alt={winner.name}
                      className="max-w-full h-auto object-contain max-h-[500px]"
                      data-testid="img-winner-photo"
                    />
                  ) : (
                    <Avatar className="h-64 w-64">
                      <AvatarImage src={winner.photo || undefined} />
                      <AvatarFallback className="text-6xl">
                        {winner.name[0]}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              </div>
            </div>

            {sponsor && (
              <div className="mt-8 flex items-center justify-center gap-3 text-white">
                <span className="text-sm uppercase tracking-wider opacity-80" data-testid="text-presented-by">
                  {t("match.presentedBy")}
                </span>
                <div className="bg-white rounded-lg px-4 py-2">
                  <img 
                    src={sponsor.logo} 
                    alt={sponsor.name}
                    className="h-8 object-contain"
                    data-testid="img-sponsor-logo"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
