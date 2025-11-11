import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { Sponsor } from "@shared/schema";

interface SponsorBarProps {
  sponsors: Sponsor[];
}

export default function SponsorBar({ sponsors }: SponsorBarProps) {
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  if (!sponsors || sponsors.length === 0) return null;

  const handleImageError = (sponsorId: string) => {
    setFailedImages(prev => new Set(prev).add(sponsorId));
  };

  const isValidImage = (logo: string) => {
    return logo && (logo.startsWith('data:image/') || logo.startsWith('http://') || logo.startsWith('https://'));
  };

  return (
    <div className="border-t border-b py-6 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Sponsored by
          </span>
        </div>
        <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide pb-2">
          {sponsors.map((sponsor) => (
            <a
              key={sponsor.id}
              href={sponsor.link || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 w-64 h-32 bg-card border-2 border-border rounded-xl p-4 hover-elevate active-elevate-2 transition-all flex items-center justify-center"
              style={{boxShadow: '0 6px 20px rgba(0, 53, 102, 0.25)'}}
              data-testid={`link-sponsor-${sponsor.id}`}
            >
              {isValidImage(sponsor.logo) && !failedImages.has(sponsor.id) ? (
                <img
                  src={sponsor.logo}
                  alt={sponsor.name}
                  className="max-w-full max-h-full object-contain"
                  onError={() => handleImageError(sponsor.id)}
                  data-testid="img-sponsor-logo"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <ImageOff className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-semibold text-foreground truncate">{sponsor.name}</span>
                </div>
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
