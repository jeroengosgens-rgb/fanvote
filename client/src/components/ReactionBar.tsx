import { ThumbsUp, Heart, Flame, HandMetal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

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

const reactionConfig = {
  like: {
    icon: ThumbsUp,
    label: "Leuk",
    color: "text-blue-500",
    fillColor: "fill-blue-500",
  },
  love: {
    icon: Heart,
    label: "Geweldig",
    color: "text-red-500",
    fillColor: "fill-red-500",
  },
  fire: {
    icon: Flame,
    label: "Vuur",
    color: "text-orange-500",
    fillColor: "fill-orange-500",
  },
  clap: {
    icon: HandMetal,
    label: "Top",
    color: "text-purple-500",
    fillColor: "fill-purple-500",
  },
};

export function ReactionBar({ 
  matchId, 
  variant = "ghost",
  size = "sm"
}: ReactionBarProps) {
  const { toast } = useToast();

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
          title: "Log in vereist",
          description: "Je moet ingelogd zijn om te reageren.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Fout",
          description: "Kon reactie niet toevoegen. Probeer het opnieuw.",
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
        title: "Fout",
        description: "Kon reactie niet verwijderen. Probeer het opnieuw.",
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

  const isPending = reactMutation.isPending || removeReactionMutation.isPending;
  const userReaction = reactionData?.userReaction;
  const counts = reactionData?.counts || {};

  return (
    <div className="flex gap-1" data-testid={`reactions-${matchId}`}>
      {(Object.keys(reactionConfig) as ReactionType[]).map((type) => {
        const config = reactionConfig[type];
        const Icon = config.icon;
        const count = counts[type] || 0;
        const isActive = userReaction === type;

        return (
          <Button
            key={type}
            variant={variant}
            size={size}
            onClick={() => handleReaction(type)}
            disabled={isPending || isLoading}
            data-testid={`button-reaction-${type}-${matchId}`}
            className="hover-elevate active-elevate-2 gap-1"
            aria-label={config.label}
          >
            <Icon 
              className={`h-4 w-4 ${isActive ? `${config.color} ${config.fillColor}` : ''}`}
            />
            {count > 0 && (
              <span 
                className="text-xs font-medium"
                data-testid={`reaction-count-${type}-${matchId}`}
              >
                {count}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
