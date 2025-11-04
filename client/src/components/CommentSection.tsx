import { useState } from "react";
import { MessageCircle, Trash2, Edit2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { nl } from "date-fns/locale";
import { useLanguage } from "@/contexts/LanguageContext";
import { CommentLikeButton } from "@/components/CommentLikeButton";

interface CommentSectionProps {
  matchId: string;
}

interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: string | null;
}

interface Comment {
  id: string;
  userId: string;
  matchId: string;
  content: string;
  createdAt: Date;
  user: User;
}

interface CurrentUser {
  id?: string;
  claims?: {
    sub: string;
    email?: string;
  };
}

export function CommentSection({ matchId }: CommentSectionProps) {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const { data: currentUser } = useQuery<CurrentUser | null>({
    queryKey: ['/api/user'],
  });

  const { data: comments, isLoading } = useQuery<Comment[]>({
    queryKey: ['/api/matches', matchId, 'comments'],
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest('POST', `/api/matches/${matchId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      setNewComment("");
      toast({
        title: t("comment.added"),
        description: t("comment.addedDesc"),
      });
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
          description: t("comment.updateError"),
          variant: "destructive",
        });
      }
    },
  });

  const updateCommentMutation = useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) => {
      await apiRequest('PATCH', `/api/comments/${id}`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'comments'] });
      setEditingId(null);
      setEditContent("");
      toast({
        title: t("comment.updated"),
        description: t("comment.updatedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("comment.error"),
        description: t("comment.updateError"),
        variant: "destructive",
      });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/comments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId, 'comments'] });
      toast({
        title: t("comment.deleted"),
        description: t("comment.deletedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("comment.error"),
        description: t("comment.deleteError"),
        variant: "destructive",
      });
    },
  });

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addCommentMutation.mutate(newComment.trim());
  };

  const handleEditComment = (comment: Comment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
  };

  const handleUpdateComment = () => {
    if (!editContent.trim() || !editingId) return;
    updateCommentMutation.mutate({ id: editingId, content: editContent.trim() });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent("");
  };

  const handleDeleteComment = (id: string) => {
    if (confirm(t("comment.deleteConfirm"))) {
      deleteCommentMutation.mutate(id);
    }
  };

  const getUserInitials = (user: User | null | undefined) => {
    if (!user) return "?";
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.firstName) return user.firstName[0].toUpperCase();
    if (user.email) return user.email[0].toUpperCase();
    return "?";
  };

  const getUserDisplayName = (user: User | null | undefined) => {
    if (!user) return "Anoniem";
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) return user.firstName;
    if (user.email) return user.email.split('@')[0];
    return "Anoniem";
  };

  const sortedComments = comments
    ? [...comments].sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    : [];

  return (
    <div className="space-y-4" data-testid={`comments-${matchId}`}>
      <div className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-lg">
          {t("match.comments")} ({comments?.length || 0})
        </h3>
      </div>

      {currentUser && (
        <div className="space-y-2">
          <Textarea
            placeholder={t("comment.writeComment")}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="resize-none min-h-20"
            data-testid="textarea-new-comment"
          />
          <div className="flex justify-end">
            <Button
              onClick={handleAddComment}
              disabled={!newComment.trim() || addCommentMutation.isPending}
              data-testid="button-add-comment"
              size="sm"
              className="gap-1.5"
            >
              <Send className="h-4 w-4" />
              {t("comment.addComment")}
            </Button>
          </div>
        </div>
      )}

      {!currentUser && (
        <div className="text-sm text-muted-foreground p-4 border rounded-md bg-muted/30">
          {t("auth.loginRequired")}
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-sm text-muted-foreground text-center py-8">
            {t("common.loading")}
          </div>
        ) : sortedComments.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-8">
            {t("match.noVotes")}
          </div>
        ) : (
          sortedComments.map((comment) => {
            const userId = currentUser?.claims?.sub || currentUser?.id;
            const isOwner = userId === comment.userId;
            const isEditing = editingId === comment.id;

            return (
              <div
                key={comment.id}
                className="border rounded-md p-4 space-y-3"
                data-testid={`comment-${comment.id}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.user?.profileImageUrl || undefined} />
                    <AvatarFallback className="text-xs">
                      {getUserInitials(comment.user)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-sm" data-testid={`comment-author-${comment.id}`}>
                          {getUserDisplayName(comment.user)}
                        </span>
                        {comment.user?.role && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            • {comment.user.role}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.createdAt), { 
                          addSuffix: true,
                          locale: nl
                        })}
                      </span>
                    </div>
                    
                    {isEditing ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="resize-none min-h-20"
                          data-testid={`textarea-edit-comment-${comment.id}`}
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={handleUpdateComment}
                            disabled={!editContent.trim() || updateCommentMutation.isPending}
                            size="sm"
                            data-testid={`button-save-comment-${comment.id}`}
                          >
                            {t("common.save")}
                          </Button>
                          <Button
                            onClick={handleCancelEdit}
                            variant="ghost"
                            size="sm"
                            data-testid={`button-cancel-edit-${comment.id}`}
                          >
                            {t("common.cancel")}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm" data-testid={`comment-content-${comment.id}`}>
                          {comment.content}
                        </p>
                        <div className="flex gap-2 pt-1 flex-wrap">
                          <CommentLikeButton commentId={comment.id} matchId={matchId} />
                          {isOwner && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditComment(comment)}
                                data-testid={`button-edit-comment-${comment.id}`}
                                className="h-7 gap-1.5"
                              >
                                <Edit2 className="h-3 w-3" />
                                {t("common.edit")}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteComment(comment.id)}
                                data-testid={`button-delete-comment-${comment.id}`}
                                className="h-7 gap-1.5 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3 w-3" />
                                {t("common.delete")}
                              </Button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
