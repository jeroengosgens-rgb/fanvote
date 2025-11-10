import { Trophy, Award, Gift } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
    if (position === 1) return <Trophy className="h-12 w-12 text-yellow-400 drop-shadow-lg" />;
    if (position === 2) return <Award className="h-12 w-12 text-gray-300 drop-shadow-lg" />;
    if (position === 3) return <Award className="h-12 w-12 text-amber-600 drop-shadow-lg" />;
    return <Gift className="h-10 w-10 text-primary drop-shadow-lg" />;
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
  
  // Dynamic grid based on number of prizes
  const getGridCols = () => {
    const count = realPrizes.length;
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2";
    if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    if (count === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
    // 5 or more prizes
    return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5";
  };

  return (
    <div className="bg-gradient-to-r from-[#001d3d] via-[#003566] to-[#005a9c] border-b border-primary/30">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="space-y-6">
          {/* Header with title and CTA */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-6">
            <div className="flex items-center gap-3">
              <Trophy className="h-7 w-7 text-yellow-400" />
              <h2 className="text-3xl font-bold text-white">{t("prize.showcaseTitle")}</h2>
            </div>
            {/* Follow Button - Large and Prominent, aligned right */}
            <Button 
              size="lg"
              className="bg-white text-[#003566] border-2 border-[#003566]/30 font-bold uppercase tracking-wider text-base px-8 py-6 whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.3)] hover:shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
              data-testid="button-follow-showcase"
            >
              {t("prize.followThisMatch")}
            </Button>
          </div>

          {/* Prize Display - Extra Large and prominent */}
          <div className={`grid ${getGridCols()} gap-5`}>
            {realPrizes.map((prize) => (
              <Card
                key={prize.id}
                className={`relative overflow-hidden bg-gradient-to-br ${getPositionGradient(prize.position)} backdrop-blur-sm border-2 ${getPositionBorder(prize.position)} hover-elevate`}
                data-testid={`prize-showcase-${prize.position}`}
              >
                <div className="p-7">
                  <div className="flex items-start gap-5">
                    <div className="flex-shrink-0 mt-1">
                      {getPositionIcon(prize.position)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-base font-bold text-muted-foreground uppercase tracking-wider">
                          {t("prize.position")}{prize.position}
                        </span>
                      </div>
                      <h3 className="font-bold text-xl mb-3 line-clamp-2">
                        {prize.title}
                      </h3>
                      <p className="text-base text-muted-foreground line-clamp-3">
                        {prize.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
