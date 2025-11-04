import { useState } from "react";
import { Download, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player } from "@shared/schema";

interface ShareImageButtonProps {
  match: Match;
  rankings?: Array<{ player: Player; totalPoints: number }>;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

export function ShareImageButton({ match, rankings, variant = "outline", size = "default" }: ShareImageButtonProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const generateImage = async (action: 'download' | 'whatsapp' = 'download') => {
    setIsGenerating(true);

    try {
      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Kan canvas context niet maken');
      }

      // Draw gradient background
      const gradient = ctx.createLinearGradient(0, 0, 1080, 1080);
      gradient.addColorStop(0, '#00A8E8');
      gradient.addColorStop(0.5, '#0087BA');
      gradient.addColorStop(1, '#006B95');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1080, 1080);

      // Set default text style
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';

      // Draw team names and scores
      ctx.font = 'bold 72px Arial, sans-serif';
      ctx.fillText(match.homeTeam, 270, 400);
      ctx.fillText(match.awayTeam, 810, 400);

      // Draw score
      ctx.font = 'bold 120px Arial, sans-serif';
      const score = `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`;
      ctx.fillText(score, 540, 540);

      // Draw status badge
      ctx.font = 'bold 32px Arial, sans-serif';
      ctx.fillStyle = '#EF4444'; // red color
      ctx.fillText(match.status.toUpperCase(), 540, 200);

      // Draw venue at bottom
      ctx.font = '28px Arial, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillText(match.venue, 540, 1000);

      // Draw BestPlayer logo/text
      ctx.font = 'bold 48px Arial, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText('BESTPLAYER', 80, 120);
      
      ctx.font = '24px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillText('Vote for the Best', 80, 160);

      // Draw rankings if available
      if (rankings && rankings.length > 0 && rankings.some(r => r.totalPoints > 0)) {
        ctx.font = 'bold 32px Arial, sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.fillText('Top Players', 80, 680);

        rankings.slice(0, 3).forEach((item, idx) => {
          const y = 740 + (idx * 80);
          ctx.font = '28px Arial, sans-serif';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fillText(`${idx + 1}. ${item.player.name}`, 100, y);
          ctx.textAlign = 'right';
          ctx.fillText(`${item.totalPoints} pts`, 1000, y);
          ctx.textAlign = 'left';
        });
      }

      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Kon blob niet maken'));
        }, 'image/png');
      });

      if (action === 'download') {
        // Download image
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `bestplayer-${match.homeTeam}-vs-${match.awayTeam}.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);

        toast({
          title: "Afbeelding gedownload!",
          description: "Je kan de afbeelding nu delen op social media.",
        });
      } else if (action === 'whatsapp') {
        // Share via WhatsApp with text
        const text = `${match.homeTeam} ${match.homeScore ?? 0} - ${match.awayScore ?? 0} ${match.awayTeam}\n\nStem op de beste speler op BestPlayer!`;
        const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
        
        // Also download the image for manual sharing
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `bestplayer-${match.homeTeam}-vs-${match.awayTeam}.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        
        // Open WhatsApp
        window.open(whatsappUrl, '_blank');

        toast({
          title: "Afbeelding gedownload!",
          description: "De afbeelding is gedownload. Upload deze in WhatsApp om te delen.",
        });
      }
    } catch (error) {
      console.error('Image generation error:', error);
      
      toast({
        title: "Fout",
        description: error instanceof Error ? error.message : "Kon afbeelding niet genereren.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            disabled={isGenerating}
            variant={variant}
            size={size}
            data-testid="button-share-image"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            {size !== "icon" && (
              <span className="ml-2">
                {isGenerating ? "Genereren..." : "Deel Afbeelding"}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => generateImage('download')}>
            <Download className="h-4 w-4 mr-2" />
            Download (Instagram/Facebook/TikTok)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => generateImage('whatsapp')}>
            <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
            Deel via WhatsApp
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

    </>
  );
}
