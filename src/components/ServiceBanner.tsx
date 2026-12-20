import { useState, useEffect } from "react";
import { X, TriangleAlert, Mail, Phone } from "lucide-react";

// Set to false to hide the banner on every page once the forms are working again.
export const SHOW_SERVICE_BANNER = true;

interface ServiceBannerProps {
  // Collapse while scrolling down, reappear when scrolling up (used inside the fixed nav).
  hideOnScroll?: boolean;
}

export default function ServiceBanner({ hideOnScroll = false }: ServiceBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  const [isScrollVisible, setIsScrollVisible] = useState(true);

  useEffect(() => {
    if (!hideOnScroll) return;
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrollVisible(currentScrollY < lastScrollY || currentScrollY < 10);
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hideOnScroll]);

  if (!SHOW_SERVICE_BANNER || isDismissed) return null;

  return (
    <div
      role="alert"
      className={`relative overflow-hidden bg-linear-to-r from-orange-700 to-red-700 text-white transition-all duration-300 ${isScrollVisible ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
        }`}
    >
      <div className="mx-auto max-w-6xl px-3 py-3 sm:px-4 lg:px-6 flex items-start justify-between gap-2 sm:gap-4">
        {/* Warning icon and message */}
        <div className="flex items-start gap-2 sm:gap-4 flex-1">
          <div className="shrink-0 mt-0.5 rounded-full bg-white/20 p-1.5 sm:p-2">
            <TriangleAlert className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-sm sm:text-base font-bold">
              <span className="sm:hidden">Online forms are down</span>
              <span className="hidden sm:inline">We're experiencing technical difficulties</span>
            </p>
            <p className="text-xs sm:text-sm leading-relaxed">
              <span className="sm:hidden">Please call or email us directly.</span>
              <span className="hidden sm:inline">
                Our contact form and online job applications are temporarily unavailable. Please call or email us directly.
              </span>
            </p>
          </div>
        </div>

        {/* Contact info and close button */}
        <div className="flex items-start gap-2 sm:gap-4">
          <div className="text-right space-y-1 hidden md:block">
            <a href="tel:7048794057" className="flex items-center justify-end gap-2 text-sm font-medium hover:underline">
              (704) 879-4057
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="mailto:electricco.cnc@gmail.com" className="flex items-center justify-end gap-2 text-sm font-medium hover:underline">
              electricco.cnc@gmail.com
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <div className="flex gap-1 md:hidden">
            <a href="tel:7048794057" aria-label="Call (704) 879-4057" className="rounded-full bg-white/20 hover:bg-white/30 p-1.5 transition-colors">
              <Phone className="h-3 w-3" aria-hidden="true" />
            </a>
            <a href="mailto:electricco.cnc@gmail.com" aria-label="Email electricco.cnc@gmail.com" className="rounded-full bg-white/20 hover:bg-white/30 p-1.5 transition-colors">
              <Mail className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
          <button
            onClick={() => setIsDismissed(true)}
            aria-label="Close banner"
            className="rounded-full bg-white/20 hover:bg-white/30 p-1.5 sm:p-2 transition-colors"
          >
            <X className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-linear-to-r from-yellow-400 to-orange-400" />
    </div>
  );
}
