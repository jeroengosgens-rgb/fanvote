import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface FollowButtonProps {
  matchId: string;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
  showCount?: boolean;
}

interface FollowData {
  count: number;
  isFollowing: boolean;
}

export function FollowButton({ 
  matchId, 
  variant = "ghost",
  size = "icon",
  showCount = false
}: FollowButtonProps) {
  const { toast } = useToast();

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
        title: "Wedstrijd gevolgd!",
        description: "Je ontvangt updates over deze wedstrijd.",
      });
    },
    onError: (error: Error) => {
      if (error.message.includes('401')) {
        toast({
          title: "Log in vereist",
          description: "Je moet ingelogd zijn om wedstrijden te volgen.",
          variant: "destructive",
        });
      } else if (error.message.includes('Already following')) {
        toast({
          title: "Al aan het volgen",
          description: "Je volgt deze wedstrijd al.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Fout",
          description: "Kon wedstrijd niet volgen. Probeer het opnieuw.",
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
        title: "Niet meer aan het volgen",
        description: "Je volgt deze wedstrijd niet meer.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Fout",
        description: "Kon wedstrijd niet ontvolgen. Probeer het opnieuw.",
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
      className="hover-elevate active-elevate-2 gap-1.5"
      aria-label={isFollowing ? "Stop met volgen" : "Volg wedstrijd"}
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
