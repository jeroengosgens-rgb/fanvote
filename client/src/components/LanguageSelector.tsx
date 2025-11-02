import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          className="text-white/90 hover:text-white hover:bg-white/10"
          data-testid="button-language-selector"
          aria-label="Select language"
        >
          <Globe className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" data-testid="language-menu">
        <DropdownMenuItem
          onClick={() => setLanguage("en")}
          data-testid="language-option-en"
          className={language === "en" ? "bg-accent" : ""}
        >
          <span className="flex items-center gap-2 w-full">
            <span className="text-lg">🇬🇧</span>
            <span>English</span>
            {language === "en" && <span className="ml-auto">✓</span>}
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setLanguage("nl")}
          data-testid="language-option-nl"
          className={language === "nl" ? "bg-accent" : ""}
        >
          <span className="flex items-center gap-2 w-full">
            <span className="text-lg">🇳🇱</span>
            <span>Nederlands</span>
            {language === "nl" && <span className="ml-auto">✓</span>}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
