import { Trophy, Award, Gift } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { FollowButton } from "@/components/FollowButton";
import { useLanguage } from "@/contexts/LanguageContext";
import type { MatchPrize } from "@shared/schema";

interface PrizeShowcaseProps {
  matchId: string;
}

interface FollowData {
  count: number;
  isFollowing: boolean;
}

export function PrizeShowcase({ matchId }: PrizeShowcaseProps) {
  const { t } = useLanguage();
  
  const { data: prizes = [], isLoading } = useQuery<MatchPrize[]>({
    queryKey: [`/api/matches/${matchId}/prizes`],
  });

  const { data: followData } = useQuery<FollowData>({
    queryKey: ['/api/matches', matchId, 'follows'],
  });

  // Filter out default prizes - only show real prizes
  const realPrizes = prizes.filter(prize => !prize.id.startsWith('default-'));

  // Don't show the showcase if no real prizes exist
  if (isLoading || realPrizes.length === 0) {
    return null;
  }

  const getPositionIcon = (position: number) => {
    if (position === 1) return <Trophy className="h-8 w-8 text-yellow-400 drop-shadow-lg" />;
    if (position === 2) return <Award className="h-8 w-8 text-gray-300 drop-shadow-lg" />;
    if (position === 3) return <Award className="h-8 w-8 text-amber-600 drop-shadow-lg" />;
    return <Gift className="h-7 w-7 text-primary drop-shadow-lg" />;
  };

  const getPositionGradient = (position: number) => {
    if (position === 1) return "from-yellow-500/20 via-amber-500/15 to-orange-500/20";
    if (position === 2) return "from-gray-400/20 via-slate-400/15 to-gray-500/20";
    if (position === 3) return "from-amber-600/20 via-orange-600/15 to-amber-700/20";
    return "from-primary/20 via-primary/15 to-primary/20";
  };

  const getPositionBorder = (position: number) => {
    if (position === 1) return "border-yellow-500/40";
    if (position === 2) return "border-gray-400/40";
    if (position === 3) return "border-amber-600/40";
    return "border-primary/40";
  };

  const followerCount = followData?.count || 0;
  const remainingPrizes = realPrizes.length - 4;

  return (
    <div className="bg-gradient-to-r from-[#001d3d] via-[#003566] to-[#005a9c] border-b border-primary/30">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="flex flex-col lg:flex-row items-center gap-6">
          {/* Prize Display */}
          <div className="flex-1 w-full">
            <div className="flex items-center gap-3 mb-4">
              <Trophy className="h-6 w-6 text-yellow-400" />
              <h2 className="text-2xl font-bold text-white">{t("prize.showcaseTitle")}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {realPrizes.slice(0, 4).map((prize) => (
                <Card
                  key={prize.id}
                  className={`relative overflow-hidden bg-gradient-to-br ${getPositionGradient(prize.position)} backdrop-blur-sm border-2 ${getPositionBorder(prize.position)} hover-elevate`}
                  data-testid={`prize-showcase-${prize.position}`}
                >
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {getPositionIcon(prize.position)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            {t("prize.position")}{prize.position}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm mb-1 line-clamp-1">
                          {prize.title}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {prize.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            {remainingPrizes > 0 && (
              <p className="text-sm text-white/70 mt-3">
                + {remainingPrizes} {remainingPrizes === 1 ? t("prize.morePrizes") : t("prize.morePrizesPlural")}
              </p>
            )}
          </div>

          {/* CTA Section */}
          <div className="lg:w-64 w-full">
            <Card className="bg-gradient-to-br from-primary/30 to-primary/20 backdrop-blur-sm border-2 border-primary/50 p-6">
              <div className="text-center space-y-4">
                <div>
                  <Trophy className="h-12 w-12 text-primary mx-auto mb-3 drop-shadow-lg" />
                  <h3 className="text-lg font-bold mb-2">{t("prize.showcaseCTA")}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {t("prize.showcaseDescription")}
                  </p>
                  {followerCount > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {t("prize.joinFans").replace("{count}", followerCount.toString())}
                    </p>
                  )}
                </div>
                <FollowButton 
                  matchId={matchId} 
                  showCount={true}
                  variant="default"
                  size="default"
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold uppercase tracking-wide"
                  data-testid="button-follow-showcase"
                />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
