import { ThumbsUp, Heart, Flame, HandMetal, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ReactionBarProps {
  matchId: string;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
}

interface ReactionData {
  counts: Record<string, number>;
  userReaction: string | null;
}

type ReactionType = 'like' | 'love' | 'fire' | 'clap';

export function ReactionBar({ 
  matchId, 
  variant = "ghost",
  size = "sm"
}: ReactionBarProps) {
  const { toast } = useToast();
  const { t } = useLanguage();

  const reactionConfig = {
    like: {
      icon: ThumbsUp,
      label: t("reaction.like"),
      color: "text-blue-500",
      fillColor: "fill-blue-500",
    },
    love: {
      icon: Heart,
      label: t("reaction.love"),
      color: "text-red-500",
      fillColor: "fill-red-500",
    },
    fire: {
      icon: Flame,
      label: t("reaction.fire"),
      color: "text-orange-500",
      fillColor: "fill-orange-500",
    },
    clap: {
      icon: HandMetal,
      label: t("reaction.top"),
      color: "text-purple-500",
      fillColor: "fill-purple-500",
    },
  };

  const { data: reactionData, isLoading } = useQuery<ReactionData>({
    queryKey: ['/api/matches', matchId, 'reactions'],
  });

  const reactMutation = useMutation({
    mutationFn: async (type: ReactionType) => {
      await apiRequest('POST', `/api/matches/${matchId}/react`, { type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'reactions'] });
    },
    onError: (error: Error) => {
      if (error.message.includes('401')) {
        toast({
          title: t("auth.loginRequired"),
          description: t("auth.loginRequiredDesc"),
          variant: "destructive",
        });
      } else {
        toast({
          title: t("comment.error"),
          description: t("reaction.error"),
          variant: "destructive",
        });
      }
    },
  });

  const removeReactionMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', `/api/matches/${matchId}/react`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'reactions'] });
    },
    onError: (error: Error) => {
      toast({
        title: t("comment.error"),
        description: t("reaction.error"),
        variant: "destructive",
      });
    },
  });

  const handleReaction = (type: ReactionType) => {
    if (reactionData?.userReaction === type) {
      removeReactionMutation.mutate();
    } else {
      reactMutation.mutate(type);
    }
  };

  const [open, setOpen] = useState(false);
  const isPending = reactMutation.isPending || removeReactionMutation.isPending;
  const userReaction = reactionData?.userReaction;
  const counts = reactionData?.counts || {};

  const handleReactionClick = (type: ReactionType) => {
    handleReaction(type);
    setOpen(false);
  };

  const totalReactions = Object.values(counts).reduce((sum, count) => sum + count, 0);
  
  const ActiveIcon = userReaction ? reactionConfig[userReaction as ReactionType]?.icon : Smile;
  const activeConfig = userReaction ? reactionConfig[userReaction as ReactionType] : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={variant}
          size={size}
          disabled={isPending || isLoading}
          data-testid={`button-reactions-${matchId}`}
          className="hover-elevate active-elevate-2 gap-2"
        >
          <ActiveIcon 
            className={`h-4 w-4 ${activeConfig ? `${activeConfig.color} ${activeConfig.fillColor}` : ''}`}
          />
          {totalReactions > 0 && (
            <span className="text-xs font-medium" data-testid={`total-reactions-${matchId}`}>
              {totalReactions}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <div className="flex flex-col gap-1" data-testid={`reaction-menu-${matchId}`}>
          {(Object.keys(reactionConfig) as ReactionType[]).map((type) => {
            const config = reactionConfig[type];
            const Icon = config.icon;
            const count = counts[type] || 0;
            const isActive = userReaction === type;

            return (
              <Button
                key={type}
                variant="ghost"
                size="sm"
                onClick={() => handleReactionClick(type)}
                disabled={isPending}
                data-testid={`button-reaction-${type}-${matchId}`}
                className={`justify-start gap-2 hover-elevate active-elevate-2 ${
                  isActive ? 'bg-accent' : ''
                }`}
              >
                <Icon 
                  className={`h-5 w-5 ${isActive ? `${config.color} ${config.fillColor}` : config.color}`}
                />
                <span className="flex-1 text-left">{config.label}</span>
                {count > 0 && (
                  <span 
                    className="text-xs font-medium text-muted-foreground min-w-[1.5rem] text-right"
                    data-testid={`reaction-count-${type}-${matchId}`}
                  >
                    {count}
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
