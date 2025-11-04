import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Shield, Copy, Trash2, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AccessManagementProps {
  matchId: string;
  trigger?: React.ReactNode;
}

interface MatchRole {
  userId: string;
  matchId: string;
  role: string;
  grantedBy: string | null;
  grantedAt: Date;
}

interface Invite {
  id: string;
  matchId: string;
  role: string;
  createdBy: string;
  createdAt: Date;
  expiresAt: Date;
  acceptedAt: Date | null;
  acceptedBy: string | null;
  revokedAt: Date | null;
  revokedBy: string | null;
  token?: string;
}

export function AccessManagement({ matchId, trigger }: AccessManagementProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [newInviteToken, setNewInviteToken] = useState<string | null>(null);

  const { data: roles = [], isLoading: rolesLoading } = useQuery<MatchRole[]>({
    queryKey: ["/api/matches", matchId, "roles"],
    enabled: open,
  });

  const { data: invites = [], isLoading: invitesLoading } = useQuery<Invite[]>({
    queryKey: ["/api/matches", matchId, "invites"],
    enabled: open,
  });

  const createInviteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest<Invite>(`/api/matches/${matchId}/invites`, {
        method: "POST",
        body: JSON.stringify({
          role: "team_b_editor",
        }),
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "invites"] });
      setNewInviteToken(data.token || null);
      toast({
        title: t("access.inviteCreated"),
        description: t("access.inviteCreatedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("common.error"),
        description: t("access.inviteError"),
        variant: "destructive",
      });
    },
  });

  const revokeInviteMutation = useMutation({
    mutationFn: async (inviteId: string) => {
      return await apiRequest(`/api/invites/${inviteId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches", matchId, "invites"] });
      toast({
        title: t("access.inviteRevoked"),
        description: t("access.inviteRevokedDesc"),
      });
    },
  });

  const copyInviteLink = (token: string) => {
    const inviteUrl = `${window.location.origin}/invite/${token}`;
    navigator.clipboard.writeText(inviteUrl);
    toast({
      title: t("access.linkCopied"),
    });
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "moderator":
        return "default";
      case "team_a_editor":
        return "secondary";
      case "team_b_editor":
        return "outline";
      default:
        return "outline";
    }
  };

  const activeInvites = invites.filter(
    (inv) => !inv.acceptedAt && !inv.revokedAt && new Date(inv.expiresAt) > new Date()
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" data-testid="button-manage-access">
            <Shield className="w-4 h-4 mr-2" />
            {t("access.manageAccess")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="dialog-access-management">
        <DialogHeader>
          <DialogTitle>{t("access.manageAccess")}</DialogTitle>
          <DialogDescription>
            {t("access.inviteTeamBDesc")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {rolesLoading ? (
            <div className="text-sm text-muted-foreground" data-testid="text-loading">
              {t("access.loading")}
            </div>
          ) : (
            <>
              <Card data-testid="card-current-roles">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    {t("access.currentRoles")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {roles.map((role, index) => (
                      <div
                        key={`${role.userId}-${role.role}`}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                        data-testid={`role-item-${index}`}
                      >
                        <div className="flex items-center gap-3">
                          <Badge variant={getRoleBadgeVariant(role.role)} data-testid={`badge-role-${index}`}>
                            {t(`access.role.${role.role}`)}
                          </Badge>
                          <span className="text-sm text-muted-foreground" data-testid={`text-user-${index}`}>
                            User: {role.userId.substring(0, 8)}...
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-invite-team-b">
                <CardHeader>
                  <CardTitle>{t("access.inviteTeamB")}</CardTitle>
                  <CardDescription>{t("access.inviteTeamBDesc")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={() => createInviteMutation.mutate()}
                    disabled={createInviteMutation.isPending}
                    className="w-full"
                    data-testid="button-create-invite"
                  >
                    {t("access.createInvite")}
                  </Button>

                  {newInviteToken && (
                    <Card className="border-primary" data-testid="card-new-invite-token">
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <p className="text-sm font-medium">{t("access.inviteCreatedDesc")}</p>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              readOnly
                              value={`${window.location.origin}/invite/${newInviteToken}`}
                              className="flex-1 px-3 py-2 text-sm bg-muted rounded-md"
                              data-testid="input-invite-url"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyInviteLink(newInviteToken)}
                              data-testid="button-copy-invite"
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              {t("access.copyLink")}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>

              {invitesLoading ? (
                <div className="text-sm text-muted-foreground">{t("common.loading")}</div>
              ) : (
                <Card data-testid="card-active-invites">
                  <CardHeader>
                    <CardTitle>{t("access.activeInvites")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activeInvites.length === 0 ? (
                      <p className="text-sm text-muted-foreground" data-testid="text-no-invites">
                        {t("access.noInvites")}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {activeInvites.map((invite, index) => (
                          <div
                            key={invite.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                            data-testid={`invite-item-${index}`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant={getRoleBadgeVariant(invite.role)} data-testid={`badge-invite-role-${index}`}>
                                  {t(`access.role.${invite.role}`)}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground" data-testid={`text-invite-expires-${index}`}>
                                {t("access.expires")}: {formatDistanceToNow(new Date(invite.expiresAt), { addSuffix: true })}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => revokeInviteMutation.mutate(invite.id)}
                              disabled={revokeInviteMutation.isPending}
                              data-testid={`button-revoke-${index}`}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              {t("access.revoke")}
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
