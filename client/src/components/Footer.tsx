import { Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-[#15151e] border-t-4 border-primary">
      <div className="max-w-7xl mx-auto">
        {/* Download App Section */}
        <div className="px-4 md:px-6 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between gap-6 border-b border-primary/30">
          <h2 className="text-xl md:text-2xl font-bold text-white uppercase tracking-wide" data-testid="text-download-app">
            {t("footer.downloadApp")}
          </h2>
          <div className="flex items-center gap-4">
            <a
              href="https://apps.apple.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-80 transition-opacity block"
              data-testid="link-app-store"
            >
              <img
                src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                alt="Download on the App Store"
                style={{ height: '40px', width: '135px' }}
                className="object-cover"
              />
            </a>
            <a
              href="https://play.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-80 transition-opacity block"
              data-testid="link-google-play"
            >
              <img
                src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                alt="Get it on Google Play"
                style={{ height: '40px', width: '135px' }}
                className="object-cover"
              />
            </a>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="px-4 md:px-6 py-6 border-b border-primary/30">
          <ul className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-sm md:text-base">
            <li>
              <Link href="/" className="text-white hover:text-white/80 transition-colors" data-testid="link-footer-home">
                {t("footer.home")}
              </Link>
            </li>
            <li>
              <Link href="/add-match" className="text-white hover:text-white/80 transition-colors" data-testid="link-footer-add-match">
                {t("footer.addMatch")}
              </Link>
            </li>
            <li>
              <button 
                onClick={() => {
                  const partnersSection = document.getElementById('partners');
                  if (partnersSection) {
                    partnersSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }} 
                className="text-white hover:text-white/80 transition-colors" 
                data-testid="link-footer-partners"
              >
                {t("footer.partners")}
              </button>
            </li>
            <li>
              <span className="text-white hover:text-white/80 cursor-not-allowed" data-testid="link-footer-about">
                {t("footer.about")}
              </span>
            </li>
            <li>
              <span className="text-white hover:text-white/80 cursor-not-allowed" data-testid="link-footer-privacy">
                {t("footer.privacy")}
              </span>
            </li>
            <li>
              <span className="text-white hover:text-white/80 cursor-not-allowed" data-testid="link-footer-contact">
                {t("footer.contact")}
              </span>
            </li>
          </ul>
        </nav>

        {/* Social Media & Copyright */}
        <div className="px-4 md:px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Social Media Icons */}
          <div className="flex items-center gap-4">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors"
              data-testid="link-facebook"
              aria-label="Facebook"
            >
              <Facebook className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors"
              data-testid="link-twitter"
              aria-label="Twitter"
            >
              <Twitter className="h-5 w-5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors"
              data-testid="link-instagram"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors"
              data-testid="link-youtube"
              aria-label="YouTube"
            >
              <Youtube className="h-5 w-5" />
            </a>
          </div>

          {/* Copyright */}
          <p className="text-white/40 text-xs md:text-sm" data-testid="text-copyright">
            {t("footer.copyright")}
          </p>
        </div>
      </div>
    </footer>
  );
}
