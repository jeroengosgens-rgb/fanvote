import { Link } from "wouter";
import { Globe, Menu, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import appLogo from "@assets/tokensports_1762012745591.jpg";

interface HeaderProps {
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
}

export default function Header({ currentLanguage, onLanguageChange }: HeaderProps) {
  const languages = [
    { code: "en", name: "English" },
    { code: "nl", name: "Nederlands" },
    { code: "fr", name: "Français" },
    { code: "de", name: "Deutsch" },
    { code: "es", name: "Español" },
  ];

  const currentLang = languages.find(lang => lang.code === currentLanguage) || languages[0];

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center gap-2 hover-elevate active-elevate-2 rounded-md px-2 py-1 -ml-2">
              <img src={appLogo} alt="BestPlayer" className="h-8 w-8" />
              <span className="text-xl font-bold hidden sm:inline">BestPlayer</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <Link href="/" data-testid="link-matches">
              <Button variant="ghost" className="gap-2">
                <Trophy className="h-4 w-4" />
                Wedstrijden
              </Button>
            </Link>
            <Link href="/add-match" data-testid="link-add-match">
              <Button variant="ghost">Wedstrijd Toevoegen</Button>
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-language">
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
                  <Button variant="ghost" size="icon" data-testid="button-menu">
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
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
