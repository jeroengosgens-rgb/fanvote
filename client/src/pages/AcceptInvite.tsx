import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function AcceptInvite() {
  const { t } = useLanguage();
  const [, params] = useRoute("/invite/:token");
  const [, setLocation] = useLocation();
  const token = params?.token;
  const [acceptResult, setAcceptResult] = useState<{ success: boolean; matchId?: string; error?: string } | null>(null);

  // Check if user is authenticated
  const { data: user, isLoading: isLoadingUser } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/user"],
  });

  const acceptInviteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest<{ success: boolean; matchId: string; role: string }>(`/api/invites/${token}/accept`, {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      setAcceptResult({ success: true, matchId: data.matchId });
      setTimeout(() => {
        setLocation(`/match/${data.matchId}`);
      }, 2000);
    },
    onError: (error: any) => {
      setAcceptResult({ success: false, error: error.message || t("access.inviteInvalidDesc") });
    },
  });

  useEffect(() => {
    if (!isLoadingUser && user && token && !acceptResult) {
      acceptInviteMutation.mutate();
    }
  }, [user, isLoadingUser, token, acceptResult]);

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>{t("auth.loginRequired")}</CardTitle>
            <CardDescription>{t("auth.loginRequiredDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => window.location.href = '/api/auth/login'}
              className="w-full"
              data-testid="button-login"
            >
              {t("auth.login")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (acceptInviteMutation.isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg font-medium">{t("access.acceptingInvite")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (acceptResult?.success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-green-500">
          <CardHeader>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <CardTitle className="text-green-700 dark:text-green-400">{t("access.inviteAccepted")}</CardTitle>
                <CardDescription>{t("access.inviteAcceptedDesc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t("common.redirecting")}...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (acceptResult?.error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive">
          <CardHeader>
            <div className="flex items-center gap-3">
              <XCircle className="h-8 w-8 text-destructive" />
              <div>
                <CardTitle className="text-destructive">{t("access.inviteInvalid")}</CardTitle>
                <CardDescription>{acceptResult.error}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setLocation("/")}
              variant="outline"
              className="w-full"
              data-testid="button-home"
            >
              {t("common.backToHome")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
