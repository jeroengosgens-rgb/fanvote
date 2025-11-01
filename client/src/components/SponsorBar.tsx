import type { Sponsor } from "@shared/schema";

interface SponsorBarProps {
  sponsors: Sponsor[];
}

export default function SponsorBar({ sponsors }: SponsorBarProps) {
  if (!sponsors || sponsors.length === 0) return null;

  return (
    <div className="border-t border-b py-4">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Sponsored by
          </span>
        </div>
        <div className="flex items-center gap-8 overflow-x-auto scrollbar-hide">
          {sponsors.map((sponsor) => (
            <a
              key={sponsor.id}
              href={sponsor.link || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 hover-elevate active-elevate-2 rounded-md p-2"
              data-testid={`link-sponsor-${sponsor.id}`}
            >
              <img
                src={sponsor.logo}
                alt={sponsor.name}
                className="h-12 object-contain grayscale hover:grayscale-0 transition-all"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
