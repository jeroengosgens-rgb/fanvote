import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import type { Partner } from "@shared/schema";

export default function PartnersSection() {
  const { data: partners = [] } = useQuery<Partner[]>({
    queryKey: ["/api/partners"]
  });

  if (partners.length === 0) {
    return null;
  }

  return (
    <section id="partners" className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] py-16 md:py-20" data-testid="section-partners">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white uppercase tracking-wide" data-testid="text-partners-title">
            Onze Partners
          </h2>
          <button 
            className="text-white/80 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium"
            data-testid="button-view-all-partners"
          >
            Bekijk alles
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 items-center">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="group relative"
              data-testid={`partner-item-${partner.id}`}
            >
              {partner.link ? (
                <a
                  href={partner.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-6 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-300 hover:scale-105 border border-white/10 hover:border-white/20"
                  data-testid={`link-partner-${partner.id}`}
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="w-full h-auto object-contain brightness-0 invert opacity-80 group-hover:opacity-100 transition-opacity"
                    style={{ maxHeight: '60px' }}
                    data-testid={`img-partner-logo-${partner.id}`}
                  />
                </a>
              ) : (
                <div className="p-6 rounded-lg bg-white/5 border border-white/10">
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="w-full h-auto object-contain brightness-0 invert opacity-80"
                    style={{ maxHeight: '60px' }}
                    data-testid={`img-partner-logo-${partner.id}`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
