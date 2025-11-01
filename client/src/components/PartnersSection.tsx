import { ExternalLink } from "lucide-react";

// Simple inline SVG logos as white icons
const partnerLogos: Record<string, string> = {
  "Adidas": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M20 70 L35 40 L50 70 Z M40 70 L55 40 L70 70 Z M60 70 L75 40 L90 70 Z" fill="white"/></svg>`,
  "Nike": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M10 80 Q30 50, 90 20 L95 30 Q40 55, 15 85 Z" fill="white"/></svg>`,
  "Puma": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M20 60 Q30 40, 50 35 Q70 32, 85 40 L80 50 Q65 45, 50 45 Q40 45, 30 55 L20 60 M75 35 Q80 30, 85 35 Q80 40, 75 35" fill="white"/></svg>`,
  "Coca-Cola": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><text x="50" y="60" font-family="cursive" font-size="24" font-weight="bold" text-anchor="middle" fill="white">Coca-Cola</text></svg>`,
  "Heineken": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 20 L60 45 L85 45 L65 60 L75 85 L50 70 L25 85 L35 60 L15 45 L40 45 Z" fill="white"/></svg>`,
  "Emirates": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><text x="50" y="55" font-family="serif" font-size="18" font-weight="bold" text-anchor="middle" fill="white">EMIRATES</text></svg>`,
  "Mastercard": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="35" cy="50" r="25" fill="white" opacity="0.8"/><circle cx="65" cy="50" r="25" fill="white" opacity="0.8"/></svg>`,
  "Visa": `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><text x="50" y="60" font-family="sans-serif" font-size="32" font-weight="bold" text-anchor="middle" fill="white">VISA</text></svg>`
};

const partners = [
  { name: "Adidas", link: "https://adidas.com" },
  { name: "Nike", link: "https://nike.com" },
  { name: "Puma", link: "https://puma.com" },
  { name: "Coca-Cola", link: "https://coca-cola.com" },
  { name: "Heineken", link: "https://heineken.com" },
  { name: "Emirates", link: "https://emirates.com" },
  { name: "Mastercard", link: "https://mastercard.com" },
  { name: "Visa", link: "https://visa.com" }
];

export default function PartnersSection() {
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-16 md:gap-20 items-center justify-items-center max-w-5xl mx-auto">
          {partners.map((partner, index) => (
            <div
              key={index}
              className="group relative w-full"
              data-testid={`partner-item-${index}`}
            >
              <a
                href={partner.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block transition-all duration-300 hover:scale-110"
                data-testid={`link-partner-${index}`}
              >
                <div 
                  className="w-full h-20 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity"
                  dangerouslySetInnerHTML={{ __html: partnerLogos[partner.name] }}
                  data-testid={`img-partner-logo-${index}`}
                />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
