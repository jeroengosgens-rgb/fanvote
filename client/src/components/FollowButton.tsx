import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface FollowButtonProps {
  matchId: string;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
  showCount?: boolean;
  className?: string;
}

interface FollowData {
  count: number;
  isFollowing: boolean;
}

export function FollowButton({ 
  matchId, 
  variant = "ghost",
  size = "icon",
  showCount = false,
  className = ""
}: FollowButtonProps) {
  const { toast } = useToast();
  const { t } = useLanguage();

  const { data: followData, isLoading } = useQuery<FollowData>({
    queryKey: ['/api/matches', matchId, 'follows'],
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', `/api/matches/${matchId}/follow`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'follows'] });
      toast({
        title: t("follow.success"),
        description: t("follow.successDesc"),
      });
    },
    onError: (error: Error) => {
      if (error.message.includes('401')) {
        toast({
          title: t("auth.loginRequired"),
          description: t("auth.loginRequiredDesc"),
          variant: "destructive",
        });
      } else if (error.message.includes('Already following')) {
        toast({
          title: t("follow.error"),
          description: t("follow.error"),
          variant: "destructive",
        });
      } else {
        toast({
          title: t("comment.error"),
          description: t("follow.error"),
          variant: "destructive",
        });
      }
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', `/api/matches/${matchId}/follow`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'follows'] });
      toast({
        title: t("follow.unfollowSuccess"),
        description: t("follow.unfollowDesc"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("comment.error"),
        description: t("follow.error"),
        variant: "destructive",
      });
    },
  });

  const handleClick = () => {
    if (followData?.isFollowing) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
  };

  const isPending = followMutation.isPending || unfollowMutation.isPending;
  const isFollowing = followData?.isFollowing || false;
  const count = followData?.count || 0;

  return (
    <Button 
      variant={variant} 
      size={size}
      onClick={handleClick}
      disabled={isPending || isLoading}
      data-testid={`button-follow-${matchId}`}
      className={cn("hover-elevate active-elevate-2 gap-1.5", className)}
      aria-label={isFollowing ? t("common.following") : t("common.follow")}
    >
      <Heart 
        className={`h-4 w-4 ${isFollowing ? 'fill-red-500 text-red-500' : ''}`} 
      />
      {showCount && count > 0 && (
        <span className="text-xs font-medium" data-testid={`follow-count-${matchId}`}>
          {count}
        </span>
      )}
    </Button>
  );
}
