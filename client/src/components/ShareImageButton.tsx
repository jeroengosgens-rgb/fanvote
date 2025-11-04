import { useState } from "react";
import html2canvas from "html2canvas";
import { Download, Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ShareImageTemplate } from "@/components/ShareImageTemplate";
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
      // Get the container and template
      const container = document.getElementById('share-image-container');
      const element = document.getElementById('share-image-template');
      
      if (!container) {
        throw new Error('Share container niet gevonden');
      }
      
      if (!element) {
        throw new Error('Share template niet gevonden');
      }

      // Remove any iframes from the template before rendering
      const iframes = element.querySelectorAll('iframe');
      console.log(`Found ${iframes.length} iframes, removing them...`);
      iframes.forEach(iframe => iframe.remove());
      
      // Temporarily move on-screen for html2canvas
      container.style.position = 'fixed';
      container.style.left = '0';
      container.style.top = '0';
      container.style.zIndex = '9999';
      container.style.opacity = '1';
      
      // Wait for render
      await new Promise(resolve => setTimeout(resolve, 500));

      // Wait for all images to load
      const images = element.querySelectorAll('img');
      const imagePromises = Array.from(images).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = () => resolve(null);
          img.onerror = () => resolve(null); // Continue even if image fails
          // Timeout after 3 seconds
          setTimeout(() => resolve(null), 3000);
        });
      });
      
      await Promise.all(imagePromises);

      // Generate image with simplified settings to avoid iframe issues
      const canvas = await html2canvas(element, {
        backgroundColor: '#00A8E8',
        scale: 1,
        width: 1080,
        height: 1080,
        logging: false,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: false,
        imageTimeout: 5000,
        removeContainer: false,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1080,
        windowHeight: 1080
      });

      // Move back off-screen
      container.style.left = '-10000px';
      container.style.zIndex = '-9999';

      // Convert to blob
      canvas.toBlob((blob) => {
        if (blob) {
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
            // Share via WhatsApp with text - universal API works on mobile and desktop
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
        }
      }, 'image/png');
    } catch (error) {
      console.error('========= IMAGE GENERATION ERROR =========');
      console.error('Error object:', error);
      console.error('Error type:', typeof error);
      console.error('Error instanceof Error:', error instanceof Error);
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('Error name:', error.name);
      }
      console.error('========= END ERROR =========');
      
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

      {/* Off-screen template for rendering - positioned far left but still rendered */}
      <div 
        id="share-image-container"
        className="fixed pointer-events-none" 
        style={{ 
          position: 'fixed',
          left: '-10000px',
          top: '0',
          zIndex: -9999,
          width: '1080px',
          height: '1080px',
          opacity: 1
        }}
      >
        <div id="share-image-template">
          <ShareImageTemplate match={match} rankings={rankings} />
        </div>
      </div>
    </>
  );
}
