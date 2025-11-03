import { Share2 } from "lucide-react";
import { SiWhatsapp, SiX, SiInstagram } from "react-icons/si";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

interface ShareButtonProps {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
}

export function ShareButton({ 
  matchId, 
  homeTeam, 
  awayTeam, 
  date,
  variant = "ghost",
  size = "icon"
}: ShareButtonProps) {
  const { toast } = useToast();
  const { t } = useLanguage();
  
  const getShareUrl = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/match/${matchId}`;
  };

  const getShareText = () => {
    return `Stem nu op de beste speler! ${homeTeam} vs ${awayTeam} - ${date} | #BestPlayer`;
  };

  const handleWhatsAppShare = () => {
    const text = `${getShareText()}\n${getShareUrl()}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleXShare = () => {
    const text = getShareText();
    const url = getShareUrl();
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(xUrl, '_blank', 'noopener,noreferrer');
  };

  const handleInstagramShare = async () => {
    const url = getShareUrl();
    const text = getShareText();
    
    // Check if Web Share API is available (especially on mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'BestPlayer',
          text: text,
          url: url,
        });
      } catch (error) {
        // User cancelled or error occurred
        if ((error as Error).name !== 'AbortError') {
          toast({
            title: t("share.failed"),
            description: t("share.copyLink"),
            variant: "destructive",
          });
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast({
          title: t("share.copied"),
          description: t("share.pasteInstagram"),
        });
      } catch (error) {
        toast({
          title: t("share.copyFailed"),
          description: t("share.tryAgain"),
          variant: "destructive",
        });
      }
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant={variant} 
          size={size}
          data-testid={`button-share-${matchId}`}
          className="hover-elevate active-elevate-2"
          aria-label={t("share.title")}
        >
          <Share2 className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem 
          onClick={handleWhatsAppShare}
          data-testid="share-whatsapp"
          className="cursor-pointer"
        >
          <SiWhatsapp className="mr-2 h-4 w-4 text-green-600" />
          <span>Share via WhatsApp</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={handleXShare}
          data-testid="share-x"
          className="cursor-pointer"
        >
          <SiX className="mr-2 h-4 w-4" />
          <span>Share via X</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={handleInstagramShare}
          data-testid="share-instagram"
          className="cursor-pointer"
        >
          <SiInstagram className="mr-2 h-4 w-4 text-pink-600" />
          <span>Share via Instagram</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
