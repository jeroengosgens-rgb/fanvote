import { Link, useLocation } from "wouter";
import { Menu, LogIn, LogOut, User, Newspaper, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User as UserType } from "@shared/schema";
import appLogo from "@assets/tokensports_1762012745591.jpg";

export default function Header() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { t } = useLanguage();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const typedUser = user as UserType | undefined;

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: t("auth.logoutSuccess") || "Logged out",
        description: t("auth.goodbye") || "See you soon!",
      });
      navigate("/");
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: t("auth.logoutFailed") || "Logout failed",
        description: t("common.tryAgain") || "Please try again",
      });
    },
  });

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#001d3d] via-[#003566] to-[#005a9c] border-b border-primary/30">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center h-16 gap-4">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center gap-3 hover-elevate active-elevate-2 rounded-md px-2 py-1 -ml-2">
              <img src={appLogo} alt="BestPlayer" className="h-10 w-10 rounded-full" />
              <span className="text-2xl font-bold text-white hidden sm:inline">BESTPLAYER</span>
            </div>
          </Link>

          <div className="flex items-center gap-0 ml-auto">
            <nav className="hidden md:flex items-center gap-0">
              <Link href="/" data-testid="link-matches">
                <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide">
                  {t("nav.matches")}
                </Button>
              </Link>
              <Link href="/#how-it-works" data-testid="link-how-it-works">
                <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide">
                  {t("howItWorks.title")}
                </Button>
              </Link>
              <Link href="/add-match" data-testid="link-add-match">
                <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide">
                  {t("match.addMatch")}
                </Button>
              </Link>
              <Link href="/predictions" data-testid="link-predictions">
                <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Predictions
                </Button>
              </Link>
              <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide" data-testid="link-blog">
                {t("nav.blog")}
              </Button>
            </nav>

            <div className="flex items-center gap-2 md:ml-2">
              {!isLoading && (
                isAuthenticated ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="gap-2 text-white/90 hover:text-white hover:bg-white/10" data-testid="button-user-menu">
                        {typedUser?.profileImageUrl ? (
                          <img 
                            src={typedUser.profileImageUrl} 
                            alt={typedUser.firstName || "User"} 
                            className="h-6 w-6 rounded-full object-cover"
                          />
                        ) : (
                          <User className="h-5 w-5" />
                        )}
                        <span className="hidden sm:inline">{typedUser?.firstName || typedUser?.email || "Account"}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <div className="px-2 py-1.5 text-sm font-medium">
                        {typedUser?.email}
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => logoutMutation.mutate()}
                        data-testid="button-logout"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        {t("auth.logout")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button asChild className="bg-primary hover:bg-primary/90 text-white" data-testid="button-login">
                    <Link href="/login">
                      <div className="flex items-center gap-2">
                        <LogIn className="h-4 w-4" />
                        {t("auth.login")}
                      </div>
                    </Link>
                  </Button>
                )
              )}

              {/* Language selector hidden - app is English only */}
              {/* <div className="text-white/90 hover:text-white">
                <LanguageSelector />
              </div> */}

              <div className="md:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-white/90 hover:text-white hover:bg-white/10" data-testid="button-menu">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <Link href="/" data-testid="link-matches-mobile">
                      <DropdownMenuItem>{t("nav.matches")}</DropdownMenuItem>
                    </Link>
                    <Link href="/#how-it-works" data-testid="link-how-it-works-mobile">
                      <DropdownMenuItem>{t("howItWorks.title")}</DropdownMenuItem>
                    </Link>
                    <Link href="/add-match" data-testid="link-add-match-mobile">
                      <DropdownMenuItem>{t("match.addMatch")}</DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem data-testid="link-blog-mobile">
                      <Newspaper className="h-4 w-4 mr-2" />
                      {t("nav.blog")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
