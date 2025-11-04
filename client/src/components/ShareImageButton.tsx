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

      // GRADIENT BACKGROUND (Light Blue to White - website style)
      const gradient = ctx.createLinearGradient(0, 0, 0, 1080);
      gradient.addColorStop(0, '#E0F7FF');  // Light cyan
      gradient.addColorStop(0.3, '#F0FBFF');
      gradient.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = gradient;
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

      // Draw modern header card with shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(40, 40, 1000, 120);
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      // BESTPLAYER header with primary color
      ctx.fillStyle = '#00A8E8';
      ctx.font = 'bold 48px Roboto, Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('BESTPLAYER', 70, 105);

      // Draw status badge (modern rounded style)
      const statusText = match.status === 'completed' ? 'FULL TIME' : match.status.toUpperCase();
      ctx.font = 'bold 18px Roboto, Arial, sans-serif';
      const statusWidth = ctx.measureText(statusText).width;
      
      // Rounded rectangle for badge
      const badgeX = 870;
      const badgeY = 75;
      const badgeWidth = statusWidth + 30;
      const badgeHeight = 36;
      const badgeRadius = 18;
      
      ctx.fillStyle = match.status === 'live' ? '#EF4444' : '#003566';
      ctx.beginPath();
      ctx.moveTo(badgeX + badgeRadius, badgeY);
      ctx.lineTo(badgeX + badgeWidth - badgeRadius, badgeY);
      ctx.quadraticCurveTo(badgeX + badgeWidth, badgeY, badgeX + badgeWidth, badgeY + badgeRadius);
      ctx.lineTo(badgeX + badgeWidth, badgeY + badgeHeight - badgeRadius);
      ctx.quadraticCurveTo(badgeX + badgeWidth, badgeY + badgeHeight, badgeX + badgeWidth - badgeRadius, badgeY + badgeHeight);
      ctx.lineTo(badgeX + badgeRadius, badgeY + badgeHeight);
      ctx.quadraticCurveTo(badgeX, badgeY + badgeHeight, badgeX, badgeY + badgeHeight - badgeRadius);
      ctx.lineTo(badgeX, badgeY + badgeRadius);
      ctx.quadraticCurveTo(badgeX, badgeY, badgeX + badgeRadius, badgeY);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(statusText, badgeX + badgeWidth / 2, badgeY + 24);

      // MATCH CARD - Main score section with shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
      ctx.shadowBlur = 25;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(60, 200, 960, 200);
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      // TEAM LOGOS AND NAMES
      const centerY = 280;
      
      // Home team logo with subtle shadow
      if (homeLogo) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 10;
        ctx.drawImage(homeLogo, 140, centerY - 50, 100, 100);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
      
      // Home team name (cleaned) - Dark Blue
      ctx.fillStyle = '#003566';
      ctx.font = 'bold 38px Roboto, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanTeamName(match.homeTeam), 190, centerY + 85);

      // SCORE - Primary color gradient
      const scoreGradient = ctx.createLinearGradient(0, centerY - 20, 0, centerY + 50);
      scoreGradient.addColorStop(0, '#00A8E8');
      scoreGradient.addColorStop(1, '#003566');
      ctx.fillStyle = scoreGradient;
      ctx.font = 'bold 110px Roboto, Arial, sans-serif';
      ctx.textAlign = 'center';
      const score = `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`;
      ctx.fillText(score, 540, centerY + 30);

      // Away team logo with subtle shadow
      if (awayLogo) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 10;
        ctx.drawImage(awayLogo, 840, centerY - 50, 100, 100);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
      
      // Away team name (cleaned) - Dark Blue
      ctx.fillStyle = '#003566';
      ctx.font = 'bold 38px Roboto, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanTeamName(match.awayTeam), 890, centerY + 85);

      // VENUE AND DATE card (modern style)
      ctx.fillStyle = 'rgba(0, 168, 232, 0.08)';
      ctx.fillRect(240, 420, 600, 60);
      
      ctx.fillStyle = '#003566';
      ctx.font = '24px Roboto, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(match.venue, 540, 450);
      
      const dateStr = new Date(match.date).toLocaleDateString('nl-NL', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
      ctx.fillStyle = '#6B7280';
      ctx.font = '20px Roboto, Arial, sans-serif';
      ctx.fillText(dateStr, 540, 472);

      // GOALS SECTION - Card style
      const goals = timelineEvents.filter(e => e.type === 'goal').sort((a, b) => (a.minute || 0) - (b.minute || 0));
      if (goals.length > 0) {
        let goalsY = 520;
        
        // Goals card with shadow
        const goalsCardHeight = 80 + (goals.length * 50);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(60, goalsY, 960, goalsCardHeight);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        
        goalsY += 50;
        
        // Goals header with accent
        ctx.fillStyle = '#00A8E8';
        ctx.font = 'bold 28px Roboto, Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('GOALS', 90, goalsY);
        goalsY += 45;

        // Draw goals with modern styling
        goals.forEach((goal, idx) => {
          // Alternating subtle background
          if (idx % 2 === 0) {
            ctx.fillStyle = 'rgba(0, 168, 232, 0.03)';
            ctx.fillRect(80, goalsY - 30, 920, 45);
          }
          
          // Minute badge
          ctx.fillStyle = '#00A8E8';
          ctx.fillRect(90, goalsY - 22, 50, 30);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 20px Roboto, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${goal.minute}'`, 115, goalsY - 2);
          
          // Player name
          ctx.fillStyle = '#003566';
          ctx.font = '26px Roboto, Arial, sans-serif';
          ctx.textAlign = 'left';
          let goalText = goal.playerName || 'Unknown';
          if (goal.assistPlayerName) {
            goalText += ` (${goal.assistPlayerName})`;
          }
          ctx.fillText(goalText, 160, goalsY);
          
          // Team indicator (cleaned) - lighter text
          ctx.fillStyle = '#6B7280';
          ctx.font = '22px Roboto, Arial, sans-serif';
          const teamName = goal.team === 'home' ? cleanTeamName(match.homeTeam) : cleanTeamName(match.awayTeam);
          ctx.textAlign = 'right';
          ctx.fillText(teamName, 980, goalsY);
          ctx.textAlign = 'left';
          
          goalsY += 50;
        });
      }

      // WOMAN/MAN OF THE MATCH - Premium card
      if (rankings && rankings.length > 0 && rankings.some(r => r.totalPoints > 0)) {
        const womanOfMatchY = goals.length > 0 ? 
          (520 + 80 + (goals.length * 50) + 40) : 520;
        
        // Premium card with shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(60, womanOfMatchY, 960, 240);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        
        // Gradient accent bar on left
        const accentGradient = ctx.createLinearGradient(60, womanOfMatchY, 70, womanOfMatchY);
        accentGradient.addColorStop(0, '#00A8E8');
        accentGradient.addColorStop(1, '#003566');
        ctx.fillStyle = accentGradient;
        ctx.fillRect(60, womanOfMatchY, 8, 240);
        
        // Title
        const titleText = match.gender === 'female' ? 'WOMAN OF THE MATCH' : 'MAN OF THE MATCH';
        ctx.fillStyle = '#003566';
        ctx.font = 'bold 32px Roboto, Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(titleText, 90, womanOfMatchY + 50);

        // Top 3 players with modern design
        rankings.slice(0, 3).forEach((item, idx) => {
          const y = womanOfMatchY + 110 + (idx * 60);
          
          // Rank badge with gradient
          const rankGradient = ctx.createRadialGradient(120, y - 10, 0, 120, y - 10, 28);
          if (idx === 0) {
            rankGradient.addColorStop(0, '#FFD700');
            rankGradient.addColorStop(1, '#FFA500');
          } else if (idx === 1) {
            rankGradient.addColorStop(0, '#E8E8E8');
            rankGradient.addColorStop(1, '#A0A0A0');
          } else {
            rankGradient.addColorStop(0, '#E5A679');
            rankGradient.addColorStop(1, '#A0522D');
          }
          ctx.fillStyle = rankGradient;
          ctx.beginPath();
          ctx.arc(120, y - 10, 28, 0, Math.PI * 2);
          ctx.fill();
          
          // Rank number with shadow
          ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
          ctx.shadowBlur = 2;
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 28px Roboto, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${idx + 1}`, 120, y + 3);
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          
          // Player name (no points) - bigger for #1
          ctx.fillStyle = '#003566';
          ctx.font = idx === 0 ? 'bold 36px Roboto, Arial, sans-serif' : '32px Roboto, Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(item.player.name, 170, y);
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
