import { ExternalLink } from "lucide-react";
import { SiNike, SiAdidas, SiPuma, SiReebok, SiMeta, SiLinkedin, SiTiktok } from "react-icons/si";

const partners = [
  { name: "Nike", link: "https://nike.com", icon: SiNike },
  { name: "Adidas", link: "https://adidas.com", icon: SiAdidas },
  { name: "Puma", link: "https://puma.com", icon: SiPuma },
  { name: "Reebok", link: "https://reebok.com", icon: SiReebok },
  { name: "Hudl", link: "https://hudl.com", text: "HUDL" },
  { name: "TorMatch", link: "#", text: "TorMatch" },
  { name: "Holland Elite", link: "#", text: "HOLLAND ELITE" },
  { name: "Meta", link: "https://meta.com", icon: SiMeta },
  { name: "LinkedIn", link: "https://linkedin.com", icon: SiLinkedin },
  { name: "TikTok", link: "https://tiktok.com", icon: SiTiktok }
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

        <div className="grid grid-cols-5 gap-8 md:gap-12 items-center justify-items-center max-w-6xl mx-auto">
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
                  className="w-full h-16 flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity"
                  data-testid={`img-partner-logo-${index}`}
                >
                  {partner.icon ? (
                    <partner.icon className="w-16 h-16 text-white" />
                  ) : (
                    <span className="text-white font-bold text-sm md:text-base text-center uppercase tracking-wider">
                      {partner.text}
                    </span>
                  )}
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
