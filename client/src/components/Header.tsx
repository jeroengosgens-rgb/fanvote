import { Link } from "wouter";
import { Globe, Menu, Trophy, LogIn, LogOut, User, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import type { User as UserType } from "@shared/schema";
import appLogo from "@assets/tokensports_1762012745591.jpg";

interface HeaderProps {
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
}

export default function Header({ currentLanguage, onLanguageChange }: HeaderProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const typedUser = user as UserType | undefined;
  
  const languages = [
    { code: "en", name: "English" },
    { code: "nl", name: "Nederlands" },
    { code: "fr", name: "Français" },
    { code: "de", name: "Deutsch" },
    { code: "es", name: "Español" },
  ];

  const currentLang = languages.find(lang => lang.code === currentLanguage) || languages[0];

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
                  Wedstrijden
                </Button>
              </Link>
              <Link href="/add-match" data-testid="link-add-match">
                <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide">
                  Wedstrijd Toevoegen
                </Button>
              </Link>
              <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10 uppercase tracking-wide" data-testid="link-blog">
                Blog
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
                      <DropdownMenuItem asChild>
                        <a href="/api/logout" data-testid="button-logout" className="w-full flex items-center gap-2">
                          <LogOut className="h-4 w-4" />
                          Uitloggen
                        </a>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button asChild className="bg-primary hover:bg-primary/90 text-white" data-testid="button-login">
                    <a href="/api/login" className="gap-2">
                      <LogIn className="h-4 w-4" />
                      Aanmelden
                    </a>
                  </Button>
                )
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-white/90 hover:text-white hover:bg-white/10" data-testid="button-language">
                    <Globe className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {languages.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => onLanguageChange(lang.code)}
                      data-testid={`button-language-${lang.code}`}
                      className={currentLang.code === lang.code ? "bg-accent" : ""}
                    >
                      {lang.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="md:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-white/90 hover:text-white hover:bg-white/10" data-testid="button-menu">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <Link href="/" data-testid="link-matches-mobile">
                      <DropdownMenuItem>Wedstrijden</DropdownMenuItem>
                    </Link>
                    <Link href="/add-match" data-testid="link-add-match-mobile">
                      <DropdownMenuItem>Wedstrijd Toevoegen</DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem data-testid="link-blog-mobile">
                      <Newspaper className="h-4 w-4 mr-2" />
                      Blog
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
