import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Clock, MapPin, Trash2, User, X } from 'lucide-react';
import {
  BRANCHES,
  BookingRecord,
  MASTERS,
  SERVICES,
  TIME_SLOTS,
  formatSom,
  getUpcomingDays,
} from '../data/barbershop';
import { Locale, TRANSLATIONS } from '../i18n/translations';

interface BookingDrawerProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  initialBranchId?: string;
  initialServiceId?: string;
  initialBarberId?: string;
  initialTab?: 'create' | 'saved';
  bookings: BookingRecord[];
  onCreateBooking: (booking: BookingRecord) => void;
  onCancelBooking: (bookingId: string) => void;
}

export function BookingDrawer({
  locale,
  isOpen,
  onClose,
  initialBranchId,
  initialServiceId,
  initialBarberId,
  initialTab = 'create',
  bookings,
  onCreateBooking,
  onCancelBooking,
}: BookingDrawerProps) {
  const t = TRANSLATIONS[locale];
  const days = useMemo(() => getUpcomingDays(7, locale), [locale]);

  const [activeTab, setActiveTab] = useState<'create' | 'saved'>(initialTab);
  const [branchId, setBranchId] = useState<string>(initialBranchId || BRANCHES[0].id);
  const [serviceId, setServiceId] = useState<string>(initialServiceId || SERVICES[0].id);
  const [barberId, setBarberId] = useState<string>(initialBarberId || 'any');
  const [selectedDateISO, setSelectedDateISO] = useState<string>(days[0].iso);
  const [selectedTime, setSelectedTime] = useState<string>('15:00');
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [confirmedRecord, setConfirmedRecord] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    if (initialBranchId) setBranchId(initialBranchId);
    if (initialServiceId) setServiceId(initialServiceId);
    if (initialBarberId) {
      setBarberId(initialBarberId);
      const foundBarber = MASTERS.find((m) => m.id === initialBarberId);
      if (foundBarber) {
        setBranchId(foundBarber.branchId);
      }
    }
    setConfirmedRecord(null);
    setErrorMessage('');
  }, [isOpen, initialBranchId, initialServiceId, initialBarberId, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const branchMasters = useMemo(
    () => MASTERS.filter((m) => m.branchId === branchId),
    [branchId]
  );

  useEffect(() => {
    if (barberId !== 'any' && !branchMasters.some((m) => m.id === barberId)) {
      setBarberId('any');
    }
  }, [branchId, barberId, branchMasters]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === serviceId) || SERVICES[0],
    [serviceId]
  );
  const selectedBranch = useMemo(
    () => BRANCHES.find((b) => b.id === branchId) || BRANCHES[0],
    [branchId]
  );
  const selectedBarber = useMemo(
    () => MASTERS.find((m) => m.id === barberId) || null,
    [barberId]
  );

  const availableTimeSlots = useMemo(() => {
    const now = new Date();
    const isToday = selectedDateISO === days[0].iso;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return TIME_SLOTS.map((slot) => {
      const [hh, mm] = slot.split(':').map(Number);
      const slotMinutes = hh * 60 + mm;
      const passedToday = isToday && slotMinutes <= currentMinutes + 30;
      const busyByMaster = selectedBarber ? selectedBarber.unavailableSlots.includes(slot) : false;
      const alreadyBooked = bookings.some(
        (b) =>
          b.branchId === branchId &&
          b.dateISO === selectedDateISO &&
          b.timeSlot === slot &&
          (barberId === 'any' || b.barberId === barberId)
      );
      return {
        slot,
        disabled: passedToday || busyByMaster || alreadyBooked,
      };
    });
  }, [selectedDateISO, days, selectedBarber, bookings, branchId, barberId]);

  useEffect(() => {
    const currentStillValid = availableTimeSlots.some(
      (item) => item.slot === selectedTime && !item.disabled
    );
    if (!currentStillValid) {
      const firstOpen = availableTimeSlots.find((item) => !item.disabled);
      if (firstOpen) {
        setSelectedTime(firstOpen.slot);
      }
    }
  }, [availableTimeSlots, selectedTime]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = clientName.trim();
    const digitsOnly = clientPhone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setErrorMessage(t.booking.nameError);
      return;
    }
    if (digitsOnly.length < 9) {
      setErrorMessage(t.booking.phoneError);
      return;
    }
    const chosenSlot = availableTimeSlots.find((s) => s.slot === selectedTime);
    if (!chosenSlot || chosenSlot.disabled) {
      setErrorMessage(t.booking.slotError);
      return;
    }

    const dayObj = days.find((d) => d.iso === selectedDateISO) || days[0];
    const resolvedBarber = selectedBarber || branchMasters[0] || MASTERS[0];
    const randomCode = `ASK-${Math.floor(1000 + Math.random() * 9000)}`;

    const record: BookingRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      code: randomCode,
      branchId: selectedBranch.id,
      branchName: selectedBranch.name[locale],
      branchAddress: selectedBranch.address[locale],
      serviceId: selectedService.id,
      serviceName: selectedService.name[locale],
      servicePriceSom: selectedService.priceSom,
      serviceDurationMinutes: selectedService.durationMinutes,
      barberId: barberId === 'any' ? 'any' : resolvedBarber.id,
      barberName:
        barberId === 'any'
          ? `${t.booking.anyMaster} (${resolvedBarber.name[locale]})`
          : resolvedBarber.name[locale],
      dateISO: dayObj.iso,
      dateLabel: dayObj.label,
      timeSlot: selectedTime,
      clientName: trimmedName,
      clientPhone: clientPhone.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    onCreateBooking(record);
    setConfirmedRecord(record);
    setErrorMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[540px] h-full bg-[#121210] border-l border-white/[0.08] flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="booking-drawer-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F1EA]"
            >
              {t.booking.title}
            </h2>
            <p className="text-xs text-[#9C968B] mt-0.5">{t.booking.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.booking.closeAria}
            className="w-10 h-10 flex items-center justify-center rounded-md border border-white/[0.1] text-[#A8A298] hover:text-[#F4F1EA] hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-3 border-b border-white/[0.08] shrink-0">
          <div className="inline-flex p-1 bg-[#1A1916] rounded-lg border border-white/[0.06] w-full">
            <button
              type="button"
              onClick={() => {
                setActiveTab('create');
                setConfirmedRecord(null);
              }}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'create'
                  ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                  : 'text-[#A8A298] hover:text-[#F4F1EA]'
              }`}
            >
              {t.booking.tabCreate}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                  : 'text-[#A8A298] hover:text-[#F4F1EA]'
              }`}
            >
              {t.booking.tabSaved(bookings.length)}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'saved' ? (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="py-16 text-center border border-dashed border-white/10 rounded-lg px-6">
                  <Calendar className="w-8 h-8 text-[#C69C6D]/70 mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-base font-medium text-[#F4F1EA]">{t.booking.emptyTitle}</p>
                  <p className="text-sm text-[#9C968B] mt-1.5 max-w-xs mx-auto">
                    {t.booking.emptySubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('create')}
                    className="mt-5 px-5 py-2.5 bg-[#C69C6D] text-[#0C0C0B] text-sm font-semibold rounded-md hover:bg-[#D4AE82] transition-colors cursor-pointer"
                  >
                    {t.booking.emptyCta}
                  </button>
                </div>
              ) : (
                bookings.map((booking) => {
                  const matchedBranch = BRANCHES.find((b) => b.id === booking.branchId);
                  const matchedService = SERVICES.find((s) => s.id === booking.serviceId);
                  const matchedBarber = MASTERS.find((m) => m.id === booking.barberId);
                  const branchDisplay = matchedBranch
                    ? `${matchedBranch.name[locale]} · ${matchedBranch.address[locale]}`
                    : `${booking.branchName} · ${booking.branchAddress}`;
                  const serviceDisplay = matchedService
                    ? matchedService.name[locale]
                    : booking.serviceName;
                  const barberDisplay = matchedBarber
                    ? matchedBarber.name[locale]
                    : booking.barberId === 'any'
                      ? t.booking.anyMaster
                      : booking.barberName;

                  return (
                    <div
                      key={booking.id}
                      className="p-5 bg-[#181714] border border-white/[0.08] rounded-lg space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="font-mono text-xs text-[#C69C6D] tabular-nums">
                            {booking.code}
                          </span>
                          <h3 className="text-base font-semibold text-[#F4F1EA] mt-0.5">
                            {serviceDisplay}
                          </h3>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#F4F1EA] tabular-nums whitespace-nowrap">
                          {formatSom(booking.servicePriceSom, locale)}
                        </span>
                      </div>

                      <div className="text-xs text-[#A8A298] space-y-1.5 pt-2 border-t border-white/[0.06]">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#C69C6D] shrink-0" />
                          <span>{branchDisplay}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-[#C69C6D] shrink-0" />
                          <span>
                            {t.booking.masterPrefix}: {barberDisplay}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#C69C6D] shrink-0" />
                          <span>
                            {booking.dateLabel} · {booking.timeSlot} ({booking.serviceDurationMinutes}{' '}
                            {t.booking.minShort})
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-4">
                        <span className="text-xs text-[#9C968B]">
                          {t.booking.guestPrefix}: {booking.clientName} · {booking.clientPhone}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#C87A7A] hover:text-[#E59898] transition-colors cursor-pointer py-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t.booking.cancelBtn}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : confirmedRecord ? (
            <div className="space-y-6 py-4">
              <div className="p-6 bg-[#181714] border border-[#C69C6D]/40 rounded-lg space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#C69C6D]/15 border border-[#C69C6D]/40 flex items-center justify-center text-[#C69C6D] shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-[#C69C6D] tabular-nums">
                      {t.booking.confirmedLabel(confirmedRecord.code)}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                      {t.booking.confirmedTitle}
                    </h3>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm border-t border-b border-white/[0.08] py-4">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#9C968B]">{t.booking.fieldBranch}</span>
                    <span className="text-[#F4F1EA] text-right">
                      {confirmedRecord.branchAddress}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#9C968B]">{t.booking.fieldService}</span>
                    <span className="text-[#F4F1EA] text-right">
                      {confirmedRecord.serviceName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#9C968B]">{t.booking.fieldMaster}</span>
                    <span className="text-[#F4F1EA] text-right">
                      {confirmedRecord.barberName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#9C968B]">{t.booking.fieldDateTime}</span>
                    <span className="text-[#F4F1EA] font-mono tabular-nums text-right">
                      {confirmedRecord.dateLabel} · {confirmedRecord.timeSlot}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 pt-2 border-t border-white/[0.06]">
                    <span className="text-[#9C968B]">{t.booking.fieldPrice}</span>
                    <span className="text-[#C69C6D] font-mono font-medium tabular-nums">
                      {formatSom(confirmedRecord.servicePriceSom, locale)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#9C968B] leading-relaxed">
                  {t.booking.confirmedNote}
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('saved')}
                    className="flex-1 min-w-[140px] py-2.5 px-4 bg-[#C69C6D] text-[#0C0C0B] text-sm font-semibold rounded-md hover:bg-[#D4AE82] transition-colors cursor-pointer"
                  >
                    {t.booking.tabSaved(bookings.length)}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="py-2.5 px-4 border border-white/15 text-[#F4F1EA] text-sm font-medium rounded-md hover:border-white/30 transition-colors cursor-pointer"
                  >
                    {t.booking.closeBtn}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-2.5">
                  {t.booking.step1}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BRANCHES.map((branch) => {
                    const active = branch.id === branchId;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setBranchId(branch.id)}
                        className={`p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1D1B17] border-[#C69C6D] text-[#F4F1EA]'
                            : 'bg-[#161513] border-white/[0.08] text-[#A8A298] hover:border-white/20 hover:text-[#F4F1EA]'
                        }`}
                      >
                        <div className="text-sm font-semibold">{branch.district[locale]}</div>
                        <div className="text-xs text-[#9C968B] mt-0.5">{branch.address[locale]}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-service-select"
                  className="block text-xs font-medium text-[#A8A298] mb-2.5"
                >
                  {t.booking.step2}
                </label>
                <select
                  id="booking-service-select"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#161513] border border-white/[0.12] rounded-lg text-sm text-[#F4F1EA] focus:outline-none focus:border-[#C69C6D]"
                >
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name[locale]} — {formatSom(service.priceSom, locale)} (
                      {service.durationMinutes} {t.booking.minShort})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-2.5">
                  {t.booking.step3}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setBarberId('any')}
                    className={`px-3.5 py-2.5 text-left rounded-lg border text-sm transition-colors cursor-pointer flex items-center justify-between ${
                      barberId === 'any'
                        ? 'bg-[#1D1B17] border-[#C69C6D] text-[#F4F1EA]'
                        : 'bg-[#161513] border-white/[0.08] text-[#A8A298] hover:border-white/20'
                    }`}
                  >
                    <span className="font-medium">{t.booking.anyMaster}</span>
                    <span className="text-xs text-[#9C968B]">{t.booking.anyMasterNote}</span>
                  </button>
                  {branchMasters.map((master) => {
                    const active = barberId === master.id;
                    return (
                      <button
                        key={master.id}
                        type="button"
                        onClick={() => setBarberId(master.id)}
                        className={`px-3.5 py-2.5 text-left rounded-lg border text-sm transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-[#1D1B17] border-[#C69C6D] text-[#F4F1EA]'
                            : 'bg-[#161513] border-white/[0.08] text-[#A8A298] hover:border-white/20'
                        }`}
                      >
                        <div>
                          <div className="font-medium text-[#F4F1EA]">{master.name[locale]}</div>
                          <div className="text-xs text-[#9C968B]">{master.role[locale]}</div>
                        </div>
                        <span className="text-xs text-[#C69C6D] whitespace-nowrap">
                          {t.booking.expShort(master.experienceYears)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-2.5">
                  {t.booking.step4}
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 mb-3">
                  {days.map((day) => {
                    const active = day.iso === selectedDateISO;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setSelectedDateISO(day.iso)}
                        className={`py-2 px-1.5 rounded-md border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#C69C6D] border-[#C69C6D] text-[#0C0C0B]'
                            : 'bg-[#161513] border-white/[0.08] text-[#A8A298] hover:border-white/20 hover:text-[#F4F1EA]'
                        }`}
                      >
                        <div className="text-[11px] font-medium truncate">{day.shortDay}</div>
                        <div className="text-xs font-mono tabular-nums mt-0.5">{day.dayNum}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {availableTimeSlots.map(({ slot, disabled }) => {
                    const active = selectedTime === slot && !disabled;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2.5 px-3 rounded-md border font-mono text-sm tabular-nums transition-colors ${
                          disabled
                            ? 'bg-[#121210] border-white/[0.04] text-[#524E48] line-through cursor-not-allowed'
                            : active
                              ? 'bg-[#C69C6D] border-[#C69C6D] text-[#0C0C0B] font-semibold cursor-pointer'
                              : 'bg-[#161513] border-white/[0.08] text-[#F4F1EA] hover:border-[#C69C6D]/60 cursor-pointer'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/[0.08]">
                <label className="block text-xs font-medium text-[#A8A298]">
                  {t.booking.step5}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => {
                        setClientName(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder={t.booking.namePlaceholder}
                      aria-label={t.booking.namePlaceholder}
                      className="w-full h-11 px-3.5 bg-[#161513] border border-white/[0.12] rounded-lg text-sm text-[#F4F1EA] placeholder:text-[#6D685F] focus:outline-none focus:border-[#C69C6D]"
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => {
                        setClientPhone(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder={t.booking.phonePlaceholder}
                      aria-label={t.booking.phonePlaceholder}
                      className="w-full h-11 px-3.5 bg-[#161513] border border-white/[0.12] rounded-lg text-sm text-[#F4F1EA] placeholder:text-[#6D685F] font-mono tabular-nums focus:outline-none focus:border-[#C69C6D]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                  aria-label={t.booking.notesPlaceholder}
                  className="w-full h-11 px-3.5 bg-[#161513] border border-white/[0.12] rounded-lg text-sm text-[#F4F1EA] placeholder:text-[#6D685F] focus:outline-none focus:border-[#C69C6D]"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#3A1E1E]/60 border border-[#C87A7A]/40 text-xs text-[#F2B8B8]"
                >
                  {errorMessage}
                </div>
              )}

              <div className="pt-2">
                <div className="flex items-center justify-between text-sm mb-3">
                  <span className="text-[#9C968B]">
                    {t.booking.totalLabel(selectedService.durationMinutes)}
                  </span>
                  <span className="font-mono text-base font-semibold text-[#F4F1EA] tabular-nums">
                    {formatSom(selectedService.priceSom, locale)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 bg-[#C69C6D] text-[#0C0C0B] text-sm font-semibold rounded-md hover:bg-[#D4AE82] active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F1EA]"
                >
                  {t.booking.submitBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
