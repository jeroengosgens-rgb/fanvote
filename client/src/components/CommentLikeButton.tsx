import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";

interface CommentLikeButtonProps {
  commentId: string;
  matchId: string;
}

interface CommentReactionData {
  count: number;
  hasReacted: boolean;
}

export function CommentLikeButton({ commentId, matchId }: CommentLikeButtonProps) {
  const { toast } = useToast();
  const { t } = useLanguage();

  const { data: reactionData, isLoading } = useQuery<CommentReactionData>({
    queryKey: ['/api/comments', commentId, 'reactions'],
  });

  const likeCommentMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', `/api/comments/${commentId}/react`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/comments', commentId, 'reactions'] });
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
          title: t("reaction.error"),
          variant: "destructive",
        });
      }
    },
  });

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    likeCommentMutation.mutate();
  };

  const count = reactionData?.count || 0;
  const hasReacted = reactionData?.hasReacted || false;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLike}
      disabled={likeCommentMutation.isPending || isLoading}
      data-testid={`button-like-comment-${commentId}`}
      className={`h-7 gap-1.5 ${hasReacted ? 'text-red-500 hover:text-red-600' : ''}`}
    >
      <Heart className={`h-3 w-3 ${hasReacted ? 'fill-current' : ''}`} />
      {count > 0 && <span className="text-xs font-medium">{count}</span>}
      <span>{hasReacted ? t("comment.liked") : t("comment.like")}</span>
    </Button>
  );
}
