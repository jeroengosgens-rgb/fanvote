import { useState } from "react";
import { Download, Loader2, Share2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Match, Player, TimelineEvent } from "@shared/schema";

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
      // Fetch timeline events synchronously
      const timelineResponse = await fetch(`/api/matches/${match.id}/timeline`);
      const timelineEvents: TimelineEvent[] = timelineResponse.ok ? await timelineResponse.json() : [];
      
      // Helper to clean team names (remove "Senioren-1", "Senioren-2" etc.)
      const cleanTeamName = (name: string) => {
        return name.replace(/\s*Senioren-?\d+$/i, '').trim();
      };

      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Kan canvas context niet maken');
      }

      // WHITE BACKGROUND
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1080, 1080);

      // Load club logos if available
      const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      };

      let homeLogo: HTMLImageElement | null = null;
      let awayLogo: HTMLImageElement | null = null;

      try {
        if (match.homeTeamLogo) {
          homeLogo = await loadImage(match.homeTeamLogo);
        }
      } catch (e) {
        console.warn('Could not load home logo');
      }

      try {
        if (match.awayTeamLogo) {
          awayLogo = await loadImage(match.awayTeamLogo);
        }
      } catch (e) {
        console.warn('Could not load away logo');
      }

      // Draw subtle top accent bar
      ctx.fillStyle = '#00A8E8';
      ctx.fillRect(0, 0, 1080, 8);

      // Draw BESTPLAYER header
      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('BESTPLAYER', 60, 80);

      // Draw status badge (top right)
      const statusText = match.status === 'completed' ? 'FULL TIME' : match.status.toUpperCase();
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillStyle = '#ffffff';
      const statusWidth = ctx.measureText(statusText).width;
      ctx.fillStyle = match.status === 'live' ? '#EF4444' : '#6B7280';
      ctx.fillRect(1080 - statusWidth - 100, 50, statusWidth + 40, 36);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(statusText, 1080 - statusWidth / 2 - 80, 75);

      // TEAM LOGOS AND NAMES
      const centerY = 220;
      
      // Home team logo
      if (homeLogo) {
        ctx.drawImage(homeLogo, 150, centerY - 60, 120, 120);
      }
      
      // Home team name (cleaned)
      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanTeamName(match.homeTeam), 210, centerY + 100);

      // SCORE
      ctx.font = 'bold 96px Arial, sans-serif';
      ctx.fillStyle = '#1a1a1a';
      ctx.textAlign = 'center';
      const score = `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`;
      ctx.fillText(score, 540, centerY + 30);

      // Away team logo
      if (awayLogo) {
        ctx.drawImage(awayLogo, 810, centerY - 60, 120, 120);
      }
      
      // Away team name (cleaned)
      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanTeamName(match.awayTeam), 870, centerY + 100);

      // VENUE AND DATE (directly under score)
      ctx.fillStyle = '#6B7280';
      ctx.font = '22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(match.venue, 540, 365);
      
      const dateStr = new Date(match.date).toLocaleDateString('nl-NL', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
      ctx.fillText(dateStr, 540, 395);

      // GOALS SECTION
      const goals = timelineEvents.filter(e => e.type === 'goal').sort((a, b) => (a.minute || 0) - (b.minute || 0));
      if (goals.length > 0) {
        let goalsY = 470;
        
        // Goals header
        ctx.fillStyle = '#6B7280';
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('GOALS', 60, goalsY);
        goalsY += 40;

        // Draw goals
        goals.forEach((goal) => {
          ctx.fillStyle = '#1a1a1a';
          ctx.font = '28px Arial, sans-serif';
          
          // Minute
          ctx.fillStyle = '#00A8E8';
          ctx.font = 'bold 26px Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`${goal.minute}'`, 60, goalsY);
          
          // Player name
          ctx.fillStyle = '#1a1a1a';
          ctx.font = '26px Arial, sans-serif';
          let goalText = goal.playerName || 'Unknown';
          if (goal.assistPlayerName) {
            goalText += ` (${goal.assistPlayerName})`;
          }
          ctx.fillText(goalText, 140, goalsY);
          
          // Team indicator (cleaned)
          ctx.fillStyle = '#6B7280';
          ctx.font = '22px Arial, sans-serif';
          const teamName = goal.team === 'home' ? cleanTeamName(match.homeTeam) : cleanTeamName(match.awayTeam);
          ctx.textAlign = 'right';
          ctx.fillText(teamName, 1020, goalsY);
          ctx.textAlign = 'left';
          
          goalsY += 45;
        });

        goalsY += 20;
      }

      // WOMAN/MAN OF THE MATCH
      if (rankings && rankings.length > 0 && rankings.some(r => r.totalPoints > 0)) {
        const womanOfMatchY = goals.length > 0 ? 650 : 450;
        
        // Title
        const titleText = match.gender === 'female' ? 'WOMAN OF THE MATCH' : 'MAN OF THE MATCH';
        ctx.fillStyle = '#6B7280';
        ctx.font = 'bold 24px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(titleText, 60, womanOfMatchY);

        // Top 3 players
        rankings.slice(0, 3).forEach((item, idx) => {
          const y = womanOfMatchY + 50 + (idx * 55);
          
          // Rank circle
          ctx.fillStyle = idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : '#CD7F32';
          ctx.beginPath();
          ctx.arc(90, y - 8, 20, 0, Math.PI * 2);
          ctx.fill();
          
          // Rank number
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 22px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${idx + 1}`, 90, y);
          
          // Player name (no points)
          ctx.fillStyle = '#1a1a1a';
          ctx.font = idx === 0 ? 'bold 30px Arial, sans-serif' : '28px Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(item.player.name, 130, y);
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
        // Download image (with clean team names)
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `bestplayer-${cleanTeamName(match.homeTeam)}-vs-${cleanTeamName(match.awayTeam)}.png`;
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
        link.download = `bestplayer-${cleanTeamName(match.homeTeam)}-vs-${cleanTeamName(match.awayTeam)}.png`;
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
