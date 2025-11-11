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
    if (position === 1) return <Trophy className="h-12 w-12 text-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.6)]" />;
    if (position === 2) return <Award className="h-12 w-12 text-gray-300 drop-shadow-[0_0_8px_rgba(209,213,219,0.6)]" />;
    if (position === 3) return <Award className="h-12 w-12 text-amber-700 drop-shadow-[0_0_8px_rgba(180,83,9,0.6)]" />;
    return <Gift className="h-10 w-10 text-primary drop-shadow-lg" />;
  };

  const getPositionGradient = (position: number) => {
    if (position === 1) return "from-yellow-400/40 via-amber-400/30 to-yellow-500/40";
    if (position === 2) return "from-gray-300/40 via-slate-300/30 to-gray-400/40";
    if (position === 3) return "from-amber-700/40 via-orange-700/30 to-amber-800/40";
    return "from-primary/20 via-primary/15 to-primary/20";
  };

  const getPositionBorder = (position: number) => {
    if (position === 1) return "border-yellow-400/70";
    if (position === 2) return "border-gray-300/70";
    if (position === 3) return "border-amber-700/70";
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
    <div className="border-b border-primary/30 bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="bg-white dark:bg-gray-50 border-2 border-[#003566]/20 rounded-xl p-8" style={{boxShadow: '0 10px 30px rgba(0, 53, 102, 0.4)'}}>
          <div className="space-y-6">
            {/* Header with title and CTA */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-6">
              <div className="flex items-center gap-3">
                <Trophy className="h-7 w-7 text-yellow-500" />
                <h2 className="text-3xl font-bold text-[#003566]">{t("prize.showcaseTitle")}</h2>
              </div>
              {/* Follow Button - Large and Prominent, aligned right */}
              <Button 
                size="lg"
                variant="default"
                className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white font-bold uppercase tracking-wider text-base px-8 py-6 whitespace-nowrap"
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
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1 relative">
                      {/* Position number badge */}
                      <div className="absolute -top-2 -left-2 bg-[#003566] text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-lg z-10 shadow-lg">
                        {prize.position}
                      </div>
                      {getPositionIcon(prize.position)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-2xl leading-tight break-words line-clamp-3">
                        {prize.title}
                      </h3>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
