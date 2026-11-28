import { Locale, TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  locale: Locale;
  onOpenBooking: () => void;
}

export function Header({ locale, onOpenBooking }: HeaderProps) {
  const t = TRANSLATIONS[locale];

  return (
    <header className="sticky top-0 z-40 bg-[#0C0C0B]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-2xl sm:text-[28px] font-semibold tracking-[0.08em] text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D] rounded-sm"
        >
          {t.brandName}
        </a>

        <nav
          aria-label={t.nav.ariaLabel}
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A8A298]"
        >
          <a
            href="#services"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C69C6D]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
          >
            {t.nav.services}
          </a>
          <a
            href="#masters"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C69C6D]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
          >
            {t.nav.masters}
          </a>
          <a
            href="#atmosphere"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C69C6D]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
          >
            {t.nav.atmosphere}
          </a>
          <a
            href="#locations"
            className="hover:text-[#F4F1EA] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#C69C6D]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
          >
            {t.nav.locations}
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-5 py-2.5 min-h-[42px] bg-[#C69C6D] text-[#0C0C0B] text-sm font-semibold rounded-md hover:bg-[#D4AE82] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F1EA]"
          >
            {t.nav.book}
          </button>
        </div>
      </div>
    </header>
  );
}
