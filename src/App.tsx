import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react';
import {
  BRANCHES,
  BookingRecord,
  HERO_IMAGE,
  MASTERS,
  RITUAL_IMAGE,
  SERVICES,
  SERVICE_CATEGORIES,
  STUDIO_PILLARS,
  ServiceCategory,
  TESTIMONIALS,
  formatSom,
} from './data/barbershop';
import { Locale, TRANSLATIONS } from './i18n/translations';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { BookingDrawer } from './components/BookingDrawer';
import { BishkekMap } from './components/BishkekMap';
import { ChatAssistant } from './components/ChatAssistant';

const BOOKINGS_STORAGE_KEY = 'aska_bishkek_bookings_v1';
const LOCALE_STORAGE_KEY = 'aska_bishkek_locale_v1';

interface BookingPreset {
  branchId?: string;
  serviceId?: string;
  barberId?: string;
  tab?: 'create' | 'saved';
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'ru';
    } catch {
      return 'ru';
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('all');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(BRANCHES[0].id);
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [bookingPreset, setBookingPreset] = useState<BookingPreset>({});
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.docTitle;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage quota errors
    }
  }, [locale, t.docTitle]);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'all') return SERVICES;
    return SERVICES.filter((service) => service.category === selectedCategory);
  }, [selectedCategory]);

  const activeBranch = useMemo(
    () => BRANCHES.find((b) => b.id === selectedLocationId) || BRANCHES[0],
    [selectedLocationId]
  );

  const openBooking = (preset: BookingPreset = {}) => {
    setBookingPreset(preset);
    setIsBookingOpen(true);
  };

  const handleCreateBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((item) => item.id !== bookingId));
  };

  return (
    <div id="top" className="min-h-screen bg-[#0C0C0B] text-[#F4F1EA] flex flex-col">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header locale={locale} onOpenBooking={() => openBooking({ tab: 'create' })} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-[78vh] lg:min-h-[82vh] flex items-end overflow-hidden border-b border-white/[0.08]">
          <div className="absolute inset-0">
            <ResilientImage
              src={HERO_IMAGE}
              alt={t.hero.imageAlt}
              title={t.hero.imageTitle}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0C0C0B]/95 via-[#0C0C0B]/70 to-[#0C0C0B]/25"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0C0C0B] via-[#0C0C0B]/30 to-[#0C0C0B]/35"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 pt-20 pb-14 sm:pb-20">
            <div className="max-w-2xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#D5CFC4]">
                  <span>{t.hero.city}</span>
                  <span aria-hidden="true" className="text-[#C69C6D]">
                    ·
                  </span>
                  <span>{t.hero.branch1}</span>
                  <span aria-hidden="true" className="text-[#C69C6D]">
                    ·
                  </span>
                  <span>{t.hero.branch2}</span>
                </div>

                <div
                  role="group"
                  aria-label={t.languageSwitchAria}
                  className="inline-flex p-0.5 bg-[#151412]/90 border border-white/[0.14] rounded-md"
                >
                  <button
                    type="button"
                    onClick={() => setLocale('ru')}
                    aria-pressed={locale === 'ru'}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      locale === 'ru'
                        ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                        : 'text-[#C9C3B8] hover:text-[#F4F1EA]'
                    }`}
                  >
                    RU
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    aria-pressed={locale === 'en'}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      locale === 'en'
                        ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                        : 'text-[#C9C3B8] hover:text-[#F4F1EA]'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              <h1
                className="font-display font-semibold text-[#F4F1EA] leading-[1.06] tracking-[-0.01em] text-balance"
                style={{ fontSize: 'clamp(2.35rem, 4.6vw, 4.15rem)' }}
              >
                {t.hero.headline}
              </h1>

              <p className="text-base sm:text-lg text-[#C9C3B8] leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => openBooking({ branchId: selectedLocationId, tab: 'create' })}
                  className="px-7 py-3.5 min-h-[48px] bg-[#C69C6D] text-[#0C0C0B] text-sm font-semibold rounded-md hover:bg-[#D4AE82] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F1EA]"
                >
                  {t.hero.cta}
                </button>

                {bookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openBooking({ tab: 'saved' })}
                    className="py-2.5 text-sm font-medium text-[#F4F1EA] border-b border-[#C69C6D]/60 hover:border-[#C69C6D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.hero.myBookings(bookings.length)}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Studio Strip */}
        <section aria-label={t.strip.ariaLabel} className="border-b border-white/[0.08] bg-[#10100E]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
            {t.strip.items.map((item, idx) => (
              <div
                key={item.num}
                className={`py-6 ${
                  idx === 0
                    ? 'sm:pr-6 lg:px-6 lg:first:pl-0'
                    : idx === 3
                      ? 'sm:pl-6 lg:px-6 lg:last:pr-0'
                      : idx % 2 === 1
                        ? 'sm:pl-6 lg:px-6'
                        : 'sm:pr-6 lg:px-6'
                }`}
              >
                <p className="text-xs font-mono text-[#C69C6D] tabular-nums">{item.num}</p>
                <p className="text-sm font-semibold text-[#F4F1EA] mt-1.5">{item.title}</p>
                <p className="text-xs text-[#9C968B] mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Services & Rituals Section */}
        <section id="services" className="py-20 sm:py-28 border-b border-white/[0.08]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
              <div className="max-w-xl">
                <p className="text-xs text-[#C69C6D] tracking-[0.04em] mb-2">
                  {t.servicesSection.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F1EA] leading-[1.1] text-balance">
                  {t.servicesSection.title}
                </h2>
              </div>

              <div
                role="tablist"
                aria-label={t.servicesSection.filterAria}
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#161513] border border-white/[0.08] rounded-lg self-start"
              >
                {SERVICE_CATEGORIES.map((category) => {
                  const active = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                          : 'text-[#A8A298] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {category.label[locale]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="py-6 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-5 group"
                >
                  <div className="flex items-start gap-5 sm:gap-8 max-w-2xl">
                    <span className="font-mono text-xs sm:text-sm text-[#C69C6D] tabular-nums pt-1 shrink-0">
                      {service.number}.
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#9C968B] mb-1">
                        <span>{service.categoryLabel[locale]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {service.durationMinutes} {t.servicesSection.minSuffix}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold text-[#F4F1EA] group-hover:text-[#C69C6D] transition-colors duration-150">
                        {service.name[locale]}
                      </h3>
                      <p className="text-sm text-[#9C968B] leading-relaxed mt-1.5">
                        {service.description[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 pl-9 md:pl-0 shrink-0">
                    <span className="font-mono text-lg font-medium text-[#F4F1EA] tabular-nums whitespace-nowrap">
                      {formatSom(service.priceSom, locale)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openBooking({
                          serviceId: service.id,
                          branchId: selectedLocationId,
                          tab: 'create',
                        })
                      }
                      className="px-4 py-2 min-h-[40px] border border-white/[0.14] text-sm font-medium text-[#F4F1EA] rounded-md hover:border-[#C69C6D] hover:text-[#C69C6D] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
                    >
                      {t.servicesSection.chooseBtn}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Master Barbers Section */}
        <section id="masters" className="py-20 sm:py-28 border-b border-white/[0.08] bg-[#10100E]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs text-[#C69C6D] tracking-[0.04em] mb-2">
                  {t.mastersSection.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F1EA] leading-[1.1] text-balance">
                  {t.mastersSection.title}
                </h2>
              </div>
              <p className="text-sm text-[#9C968B] max-w-sm leading-relaxed">
                {t.mastersSection.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {MASTERS.map((master) => (
                <article
                  key={master.id}
                  className="bg-[#151412] border border-white/[0.08] rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#1A1916]">
                    <ResilientImage
                      src={master.image}
                      alt={`${master.name[locale]} — ${master.role[locale]}`}
                      title={master.name[locale]}
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#9C968B]">
                        <span>{master.branchShort[locale]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {t.mastersSection.expLabel(master.experienceYears)}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-semibold text-[#F4F1EA] mt-2">
                        {master.name[locale]}
                      </h3>
                      <p className="text-xs text-[#C69C6D] mt-0.5">{master.role[locale]}</p>

                      <p className="text-sm text-[#C9C3B8] font-medium mt-3">
                        {master.specialty[locale]}
                      </p>
                      <p className="text-sm text-[#9C968B] leading-relaxed mt-2">
                        {master.bio[locale]}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openBooking({
                          barberId: master.id,
                          branchId: master.branchId,
                          tab: 'create',
                        })
                      }
                      className="w-full py-2.5 px-4 min-h-[42px] border border-white/[0.14] text-sm font-medium text-[#F4F1EA] rounded-md hover:bg-[#C69C6D] hover:text-[#0C0C0B] hover:border-[#C69C6D] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
                    >
                      {t.mastersSection.bookBtn}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Atmosphere, Craft & Client Proof Section */}
        <section id="atmosphere" className="py-20 sm:py-28 border-b border-white/[0.08]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-16">
            <div className="max-w-xl">
              <p className="text-xs text-[#C69C6D] tracking-[0.04em] mb-2">
                {t.atmosphereSection.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F1EA] leading-[1.1] text-balance">
                {t.atmosphereSection.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col">
                <div className="relative flex-1 min-h-[300px] rounded-lg overflow-hidden border border-white/[0.08]">
                  <ResilientImage
                    src={RITUAL_IMAGE}
                    alt={t.atmosphereSection.imageAlt}
                    title={t.atmosphereSection.imageTitle}
                    className="w-full h-full lg:h-full object-cover"
                  />
                </div>
                <p className="text-xs text-[#9C968B] mt-3">{t.atmosphereSection.caption}</p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {STUDIO_PILLARS.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="p-6 bg-[#141311] border border-white/[0.08] rounded-lg flex flex-col justify-between gap-4"
                  >
                    <span className="font-mono text-xs text-[#C69C6D] tabular-nums">
                      {pillar.number}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-[#F4F1EA]">
                        {pillar.title[locale]}
                      </h3>
                      <p className="text-sm text-[#9C968B] leading-relaxed mt-2">
                        {pillar.description[locale]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Adjacent Client Proof */}
            <div className="pt-8 border-t border-white/[0.08]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {TESTIMONIALS.map((item) => (
                  <blockquote
                    key={item.id}
                    className="p-6 sm:p-8 bg-[#121210] border border-white/[0.08] rounded-lg flex flex-col justify-between gap-6"
                  >
                    <p className="text-base text-[#E5E0D5] leading-relaxed">
                      «{item.quote[locale]}»
                    </p>
                    <footer>
                      <div className="text-sm font-semibold text-[#F4F1EA]">
                        {item.author[locale]}
                      </div>
                      <div className="text-xs text-[#9C968B] mt-0.5">
                        {item.role[locale]} · {item.branchLabel[locale]}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bishkek Locations & Booking Section */}
        <section id="locations" className="py-20 sm:py-28 bg-[#10100E]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs text-[#C69C6D] tracking-[0.04em] mb-2">
                    {t.locationsSection.kicker}
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F1EA] leading-[1.1] text-balance">
                    {t.locationsSection.title}
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-[#9C968B] leading-relaxed">
                  {t.locationsSection.subtitle}
                </p>

                <div className="flex flex-col gap-3">
                  {BRANCHES.map((branch) => {
                    const active = branch.id === activeBranch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setSelectedLocationId(branch.id)}
                        className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#191815] border-[#C69C6D]'
                            : 'bg-[#141311] border-white/[0.08] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-base font-semibold text-[#F4F1EA]">
                            {branch.district[locale]}
                          </span>
                          <span className="text-xs text-[#C69C6D] tabular-nums">
                            {t.locationsSection.chairsLabel(branch.chairsCount)}
                          </span>
                        </div>
                        <div className="text-sm text-[#9C968B] mt-1">{branch.address[locale]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="p-6 sm:p-8 bg-[#151412] border border-white/[0.08] rounded-lg space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                    <div>
                      <p className="text-xs text-[#C69C6D]">{activeBranch.district[locale]}</p>
                      <h3 className="font-display text-3xl font-semibold text-[#F4F1EA] mt-1">
                        {activeBranch.address[locale]}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBooking({ branchId: activeBranch.id, tab: 'create' })}
                      className="px-6 py-3 min-h-[44px] bg-[#C69C6D] text-[#0C0C0B] text-sm font-semibold rounded-md hover:bg-[#D4AE82] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                    >
                      {t.locationsSection.bookBranchBtn}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[#C69C6D]">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span className="font-medium text-[#F4F1EA]">
                          {t.locationsSection.landmarkTitle}
                        </span>
                      </div>
                      <p className="text-[#9C968B] leading-relaxed">
                        {activeBranch.landmark[locale]}
                      </p>
                      <p className="text-[#9C968B] leading-relaxed">
                        {activeBranch.parking[locale]}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[#C69C6D]">
                          <Clock className="w-4 h-4 shrink-0" />
                          <span className="font-medium text-[#F4F1EA]">
                            {t.locationsSection.hoursTitle}
                          </span>
                        </div>
                        <p className="text-[#9C968B] tabular-nums">
                          {activeBranch.hours[locale]}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[#C69C6D]">
                          <Phone className="w-4 h-4 shrink-0" />
                          <span className="font-medium text-[#F4F1EA]">
                            {t.locationsSection.phoneTitle}
                          </span>
                        </div>
                        <a
                          href={`tel:${activeBranch.phone.replace(/[^\d+]/g, '')}`}
                          className="inline-flex items-center gap-1.5 font-mono text-[#F4F1EA] hover:text-[#C69C6D] transition-colors tabular-nums"
                        >
                          {activeBranch.phone}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <BishkekMap
                  locale={locale}
                  selectedBranchId={selectedLocationId}
                  onSelectBranch={setSelectedLocationId}
                  onBookBranch={(branchId) => openBooking({ branchId, tab: 'create' })}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0C0C0B] py-12">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <span className="font-display text-2xl font-semibold tracking-[0.08em] text-[#F4F1EA]">
              {t.brandName}
            </span>
            <p className="text-xs text-[#9C968B] mt-1.5">{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9C968B]">
            <a href="#services" className="hover:text-[#F4F1EA] transition-colors">
              {t.nav.services}
            </a>
            <a href="#masters" className="hover:text-[#F4F1EA] transition-colors">
              {t.nav.masters}
            </a>
            <a href="#atmosphere" className="hover:text-[#F4F1EA] transition-colors">
              {t.nav.atmosphere}
            </a>
            <a href="#locations" className="hover:text-[#F4F1EA] transition-colors">
              {t.nav.locations}
            </a>
            <button
              type="button"
              onClick={() => openBooking({ tab: 'saved' })}
              className="hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              {t.footer.myBookings(bookings.length)}
            </button>
            <div
              role="group"
              aria-label={t.languageSwitchAria}
              className="inline-flex items-center gap-1.5 border border-white/[0.1] rounded px-2 py-1"
            >
              <button
                type="button"
                onClick={() => setLocale('ru')}
                aria-pressed={locale === 'ru'}
                className={`cursor-pointer ${
                  locale === 'ru' ? 'text-[#C69C6D] font-semibold' : 'hover:text-[#F4F1EA]'
                }`}
              >
                RU
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                className={`cursor-pointer ${
                  locale === 'en' ? 'text-[#C69C6D] font-semibold' : 'hover:text-[#F4F1EA]'
                }`}
              >
                EN
              </button>
            </div>
            <span className="text-[#6D685F]">{t.footer.copyright}</span>
          </div>
        </div>
      </footer>

      <BookingDrawer
        locale={locale}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialBranchId={bookingPreset.branchId}
        initialServiceId={bookingPreset.serviceId}
        initialBarberId={bookingPreset.barberId}
        initialTab={bookingPreset.tab || 'create'}
        bookings={bookings}
        onCreateBooking={handleCreateBooking}
        onCancelBooking={handleCancelBooking}
      />

      <ChatAssistant locale={locale} onOpenBooking={() => openBooking({ tab: 'create' })} />
    </div>
  );
}
