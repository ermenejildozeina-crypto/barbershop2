export type Locale = 'ru' | 'en';

export interface Translations {
  brandName: string;
  docTitle: string;
  nav: {
    ariaLabel: string;
    services: string;
    masters: string;
    atmosphere: string;
    locations: string;
    book: string;
  };
  hero: {
    city: string;
    branch1: string;
    branch2: string;
    headline: string;
    subtitle: string;
    cta: string;
    myBookings: (count: number) => string;
    imageAlt: string;
    imageTitle: string;
  };
  strip: {
    ariaLabel: string;
    items: { num: string; title: string; desc: string }[];
  };
  servicesSection: {
    kicker: string;
    title: string;
    filterAria: string;
    chooseBtn: string;
    minSuffix: string;
  };
  mastersSection: {
    kicker: string;
    title: string;
    subtitle: string;
    expLabel: (years: number) => string;
    bookBtn: string;
  };
  atmosphereSection: {
    kicker: string;
    title: string;
    imageAlt: string;
    imageTitle: string;
    caption: string;
  };
  locationsSection: {
    kicker: string;
    title: string;
    subtitle: string;
    chairsLabel: (count: number) => string;
    bookBranchBtn: string;
    landmarkTitle: string;
    hoursTitle: string;
    phoneTitle: string;
  };
  footer: {
    tagline: string;
    myBookings: (count: number) => string;
    copyright: string;
  };
  booking: {
    title: string;
    subtitle: string;
    closeAria: string;
    tabCreate: string;
    tabSaved: (count: number) => string;
    emptyTitle: string;
    emptySubtitle: string;
    emptyCta: string;
    masterPrefix: string;
    guestPrefix: string;
    cancelBtn: string;
    confirmedLabel: (code: string) => string;
    confirmedTitle: string;
    fieldBranch: string;
    fieldService: string;
    fieldMaster: string;
    fieldDateTime: string;
    fieldPrice: string;
    confirmedNote: string;
    closeBtn: string;
    step1: string;
    step2: string;
    step3: string;
    anyMaster: string;
    anyMasterNote: string;
    expShort: (years: number) => string;
    step4: string;
    step5: string;
    namePlaceholder: string;
    phonePlaceholder: string;
    notesPlaceholder: string;
    nameError: string;
    phoneError: string;
    slotError: string;
    totalLabel: (mins: number) => string;
    submitBtn: string;
    minShort: string;
  };
  map: {
    loading: string;
    resolveError: string;
    loadFailedTitle: string;
    loadFailedDesc: string;
    missingKeyTitle: string;
    missingKeyDesc: string;
    bothBranchesBtn: string;
    routeFromMeBtn: string;
    locatingBtn: string;
    buildingRouteBtn: string;
    resetBtn: string;
    driving: string;
    walking: string;
    routeTo: string;
    km: string;
    min: string;
    geoUnsupported: string;
    geoDenied: string;
    routeNotFound: string;
    routeFailed: string;
    bookHereBtn: string;
    userLocationTitle: string;
  };
  chat: {
    sectionAria: string;
    openAria: string;
    closeAria: string;
    buttonLabel: string;
    title: string;
    subtitle: string;
    bookBtn: string;
    welcome: string;
    quickPromptsTitle: string;
    quickPrompts: string[];
    typing: string;
    placeholder: string;
    inputAria: string;
    sendAria: string;
    fetchError: string;
    networkError: string;
  };
  languageSwitchAria: string;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  ru: {
    brandName: 'АСКА',
    docTitle: 'АСКА — Премиум барбершоп в Бишкеке',
    nav: {
      ariaLabel: 'Основная навигация',
      services: 'Услуги',
      masters: 'Мастера',
      atmosphere: 'Атмосфера',
      locations: 'Адреса',
      book: 'Записаться',
    },
    hero: {
      city: 'Бишкек',
      branch1: 'ул. Раззакова, 32',
      branch2: 'ул. Юнусалиева, 177/1',
      headline: 'Точность клинка и спокойствие мужского клуба в сердце Бишкека',
      subtitle:
        'Классические и современные стрижки с учётом роста волос, королевское бритьё горячим полотенцем и сервис без суеты.',
      cta: 'Записаться к мастеру',
      myBookings: (count) => `Мои записи (${count})`,
      imageAlt: 'Интерьер мужского клуба и барбершопа АСКА в Бишкеке',
      imageTitle: 'АСКА · Интерьер клуба',
    },
    strip: {
      ariaLabel: 'Стандарты клуба',
      items: [
        {
          num: '01',
          title: 'Два филиала в Бишкеке',
          desc: 'Золотой квадрат и Орто-Сай с парковкой',
        },
        {
          num: '02',
          title: 'Ежедневно 10:00 — 22:00',
          desc: 'Приём строго по записи без ожидания',
        },
        {
          num: '03',
          title: 'Стерильность класса А',
          desc: 'Автоклав и крафт-пакет перед гостем',
        },
        {
          num: '04',
          title: 'Бар и отдых',
          desc: 'Спешелти-кофе или горный чай к визиту',
        },
      ],
    },
    servicesSection: {
      kicker: 'Прейскурант клуба',
      title: 'Услуги и ритуалы ухода',
      filterAria: 'Фильтр услуг по категориям',
      chooseBtn: 'Выбрать',
      minSuffix: 'мин',
    },
    mastersSection: {
      kicker: 'Команда мастеров',
      title: 'Барберы с характером и школой',
      subtitle:
        'Каждый мастер проходит внутреннюю аттестацию по геометрии стрижки и технике влажного бритья.',
      expLabel: (years) => `Стаж ${years} лет`,
      bookBtn: 'Записаться к мастеру',
    },
    atmosphereSection: {
      kicker: 'Детали и культура',
      title: 'Место, где не нужно торопиться',
      imageAlt: 'Ритуал влажного бритья с горячим полотенцем и опасной бритвой в АСКА',
      imageTitle: 'Ритуал горячего полотенца',
      caption: 'Каменная стойка, японская сталь Feather и натуральные масла сандала',
    },
    locationsSection: {
      kicker: 'Адреса в Бишкеке',
      title: 'Две точки в городе',
      subtitle:
        'Оба филиала работают по единому стандарту тишины, стерильности и качества инструмента. Выберите удобный район.',
      chairsLabel: (count) => `${count} кресел`,
      bookBranchBtn: 'Записаться в этот филиал',
      landmarkTitle: 'Ориентир и парковка',
      hoursTitle: 'Часы работы',
      phoneTitle: 'Телефон администратора',
    },
    footer: {
      tagline: 'Мужской клуб и барбершоп в Бишкеке · ул. Раззакова, 32 · ул. Юнусалиева, 177/1',
      myBookings: (count) => `Мои записи (${count})`,
      copyright: '© 2026 АСКА',
    },
    booking: {
      title: 'Онлайн-запись в АСКА',
      subtitle: 'Бишкек · Подтверждение без предоплаты',
      closeAria: 'Закрыть окно записи',
      tabCreate: 'Новая запись',
      tabSaved: (count) => `Мои записи (${count})`,
      emptyTitle: 'У вас пока нет активных записей',
      emptySubtitle: 'Выберите удобный филиал в Бишкеке, услугу и свободное время мастера.',
      emptyCta: 'Перейти к выбору времени',
      masterPrefix: 'Мастер',
      guestPrefix: 'Гость',
      cancelBtn: 'Отменить',
      confirmedLabel: (code) => `Запись ${code} подтверждена`,
      confirmedTitle: 'Ждём вас в АСКА',
      fieldBranch: 'Филиал',
      fieldService: 'Услуга',
      fieldMaster: 'Мастер',
      fieldDateTime: 'Дата и время',
      fieldPrice: 'Стоимость',
      confirmedNote:
        'Запись сохранена в разделе «Мои записи». Если планы изменятся, вы можете отменить визит в один клик или позвонить администратору филиала.',
      closeBtn: 'Закрыть',
      step1: '1. Выберите филиал в Бишкеке',
      step2: '2. Услуга',
      step3: '3. Мастер',
      anyMaster: 'Любой свободный мастер филиала',
      anyMasterNote: 'Ближайшее окно',
      expShort: (years) => `Стаж ${years} лет`,
      step4: '4. Дата и время визита',
      step5: '5. Контактные данные',
      namePlaceholder: 'Ваше имя',
      phonePlaceholder: '+996 (555) 00-00-00',
      notesPlaceholder: 'Пожелания к визиту (необязательно)',
      nameError: 'Пожалуйста, укажите ваше имя (минимум 2 буквы).',
      phoneError: 'Введите корректный номер телефона в формате +996 XXX XX-XX-XX.',
      slotError: 'Выбранное время уже занято. Пожалуйста, выберите другой слот.',
      totalLabel: (mins) => `Итого · ${mins} мин`,
      submitBtn: 'Подтвердить запись',
      minShort: 'мин',
    },
    map: {
      loading: 'Загружаем интерактивную карту Бишкека...',
      resolveError: 'Не удалось определить координаты филиалов на карте.',
      loadFailedTitle: 'Не удалось загрузить Google Карту',
      loadFailedDesc: 'Проверьте сетевое соединение или настройки доступа к Google Maps Platform.',
      missingKeyTitle: 'Карта ожидает ключ Google Maps API',
      missingKeyDesc: 'После активации ключа карты здесь отобразятся оба филиала АСКА в Бишкеке.',
      bothBranchesBtn: 'Оба филиала на карте',
      routeFromMeBtn: 'Маршрут от меня',
      locatingBtn: 'Определяем геопозицию...',
      buildingRouteBtn: 'Строим маршрут...',
      resetBtn: 'Сбросить',
      driving: 'На авто',
      walking: 'Пешком',
      routeTo: 'Маршрут до филиала',
      km: 'км',
      min: 'мин',
      geoUnsupported: 'Браузер не поддерживает определение геолокации.',
      geoDenied: 'Доступ к геолокации отклонён. Разрешите доступ в браузере, чтобы построить маршрут.',
      routeNotFound: 'Не удалось построить маршрут до выбранного филиала.',
      routeFailed: 'Не удалось рассчитать маршрут. Проверьте доступность сервиса.',
      bookHereBtn: 'Записаться сюда',
      userLocationTitle: 'Ваше местоположение',
    },
    chat: {
      sectionAria: 'Онлайн-консьерж АСКА',
      openAria: 'Открыть чат с консьержем АСКА',
      closeAria: 'Закрыть чат',
      buttonLabel: 'Консьерж',
      title: 'Консьерж АСКА',
      subtitle: 'Подбор стрижки, мастера и консультация',
      bookBtn: 'Записаться',
      welcome:
        'Здравствуйте. Я консьерж клуба «АСКА». Помогу выбрать услугу, подобрать мастера под тип волос или сориентировать по нашим филиалам в Бишкеке.',
      quickPromptsTitle: 'Частые вопросы:',
      quickPrompts: [
        'Какого мастера выбрать для классической стрижки?',
        'Что входит в королевское бритьё?',
        'Чем отличаются филиалы на Раззакова и в Орто-Сае?',
      ],
      typing: 'Печатает...',
      placeholder: 'Спросите о стрижке или мастерах...',
      inputAria: 'Сообщение консьержу',
      sendAria: 'Отправить сообщение',
      fetchError: 'Не удалось получить ответ от ассистента.',
      networkError: 'Ошибка соединения с сервером. Попробуйте ещё раз.',
    },
    languageSwitchAria: 'Переключение языка интерфейса',
  },
  en: {
    brandName: 'ASKA',
    docTitle: 'ASKA — Premium Barbershop in Bishkek',
    nav: {
      ariaLabel: 'Main navigation',
      services: 'Services',
      masters: 'Masters',
      atmosphere: 'Atmosphere',
      locations: 'Locations',
      book: 'Book Now',
    },
    hero: {
      city: 'Bishkek',
      branch1: '32 Razzakova St',
      branch2: '177/1 Yunusalieva St',
      headline: 'Blade precision and quiet men’s club culture in the heart of Bishkek',
      subtitle:
        'Classic and modern haircuts tailored to hair growth, hot-towel straight-razor shaves, and unhurried craft.',
      cta: 'Book an Appointment',
      myBookings: (count) => `My Bookings (${count})`,
      imageAlt: 'Interior of ASKA men’s club and barbershop in Bishkek',
      imageTitle: 'ASKA · Club Interior',
    },
    strip: {
      ariaLabel: 'Club standards',
      items: [
        {
          num: '01',
          title: 'Two Bishkek Locations',
          desc: 'Golden Square & Orto-Sai with guest parking',
        },
        {
          num: '02',
          title: 'Daily 10:00 — 22:00',
          desc: 'Strictly by appointment with zero wait time',
        },
        {
          num: '03',
          title: 'Class-A Sterilization',
          desc: 'Autoclave pouches opened in front of you',
        },
        {
          num: '04',
          title: 'Lounge & Refreshments',
          desc: 'Complimentary specialty coffee or mountain tea',
        },
      ],
    },
    servicesSection: {
      kicker: 'Service Menu',
      title: 'Services & Grooming Rituals',
      filterAria: 'Filter services by category',
      chooseBtn: 'Select',
      minSuffix: 'min',
    },
    mastersSection: {
      kicker: 'Master Barbers',
      title: 'Craftsmen with discipline and signature style',
      subtitle:
        'Every barber completes internal certification in scissor architecture, skin fades, and wet straight-razor shaving.',
      expLabel: (years) => `${years} yrs exp`,
      bookBtn: 'Book with Master',
    },
    atmosphereSection: {
      kicker: 'Craft & Culture',
      title: 'A quiet room where nothing is rushed',
      imageAlt: 'Hot towel straight-razor shave ritual and grooming tools at ASKA',
      imageTitle: 'Hot Towel Shave Ritual',
      caption: 'Honed basalt stone counter, Japanese Feather steel, and natural sandalwood oils',
    },
    locationsSection: {
      kicker: 'Bishkek Addresses',
      title: 'Two Clubs in the City',
      subtitle:
        'Both lounges follow identical standards of calm acoustics, medical sterilization, and tool precision. Choose your neighborhood.',
      chairsLabel: (count) => `${count} chairs`,
      bookBranchBtn: 'Book This Location',
      landmarkTitle: 'Landmark & Parking',
      hoursTitle: 'Opening Hours',
      phoneTitle: 'Reception Phone',
    },
    footer: {
      tagline: 'Men’s Club & Barbershop in Bishkek · 32 Razzakova St · 177/1 Yunusalieva St',
      myBookings: (count) => `My Bookings (${count})`,
      copyright: '© 2026 ASKA',
    },
    booking: {
      title: 'Online Booking · ASKA',
      subtitle: 'Bishkek · Confirmed without prepayment',
      closeAria: 'Close booking drawer',
      tabCreate: 'New Booking',
      tabSaved: (count) => `My Bookings (${count})`,
      emptyTitle: 'You have no active bookings yet',
      emptySubtitle: 'Select a convenient Bishkek branch, grooming service, and available time slot.',
      emptyCta: 'Choose Date & Time',
      masterPrefix: 'Master',
      guestPrefix: 'Guest',
      cancelBtn: 'Cancel',
      confirmedLabel: (code) => `Booking ${code} confirmed`,
      confirmedTitle: 'We look forward to welcoming you',
      fieldBranch: 'Location',
      fieldService: 'Service',
      fieldMaster: 'Barber',
      fieldDateTime: 'Date & Time',
      fieldPrice: 'Total',
      confirmedNote:
        'Your reservation is saved under «My Bookings». If your plans change, you can cancel in one click or call branch reception.',
      closeBtn: 'Close',
      step1: '1. Select Bishkek Location',
      step2: '2. Service',
      step3: '3. Master Barber',
      anyMaster: 'Any Available Master',
      anyMasterNote: 'Earliest opening',
      expShort: (years) => `${years} yrs exp`,
      step4: '4. Date & Time',
      step5: '5. Contact Details',
      namePlaceholder: 'Your name',
      phonePlaceholder: '+996 (555) 00-00-00',
      notesPlaceholder: 'Visit preferences (optional)',
      nameError: 'Please enter your name (at least 2 characters).',
      phoneError: 'Please enter a valid phone number (+996 XXX XX-XX-XX).',
      slotError: 'The selected time slot is unavailable. Please pick another time.',
      totalLabel: (mins) => `Total · ${mins} min`,
      submitBtn: 'Confirm Booking',
      minShort: 'min',
    },
    map: {
      loading: 'Loading interactive Bishkek map...',
      resolveError: 'Unable to resolve branch coordinates on the map.',
      loadFailedTitle: 'Unable to load Google Maps',
      loadFailedDesc: 'Please check your network connection or Google Maps Platform configuration.',
      missingKeyTitle: 'Map awaiting Google Maps API key',
      missingKeyDesc: 'Once configured, both ASKA Bishkek locations will appear here.',
      bothBranchesBtn: 'Show Both Branches',
      routeFromMeBtn: 'Directions from Me',
      locatingBtn: 'Locating you...',
      buildingRouteBtn: 'Computing route...',
      resetBtn: 'Reset',
      driving: 'Drive',
      walking: 'Walk',
      routeTo: 'Route to',
      km: 'km',
      min: 'min',
      geoUnsupported: 'Your browser does not support geolocation.',
      geoDenied: 'Location permission denied. Allow location access in your browser to build a route.',
      routeNotFound: 'Could not find a route to the selected branch.',
      routeFailed: 'Unable to compute route. Please check service availability.',
      bookHereBtn: 'Book Here',
      userLocationTitle: 'Your Location',
    },
    chat: {
      sectionAria: 'ASKA Online Concierge',
      openAria: 'Open ASKA Concierge chat',
      closeAria: 'Close chat',
      buttonLabel: 'Concierge',
      title: 'ASKA Concierge',
      subtitle: 'Haircut advice, masters & branch info',
      bookBtn: 'Book Now',
      welcome:
        'Welcome to ASKA. I am the club concierge—ask me about haircut styles, beard rituals, our barbers, or either Bishkek location.',
      quickPromptsTitle: 'Suggested questions:',
      quickPrompts: [
        'Which barber is best for a classic scissor cut?',
        'What is included in the Royal Shave?',
        'How do the Razzakova and Orto-Sai branches differ?',
      ],
      typing: 'Typing...',
      placeholder: 'Ask about cuts, beards, or barbers...',
      inputAria: 'Message ASKA Concierge',
      sendAria: 'Send message',
      fetchError: 'Unable to get a response from the concierge.',
      networkError: 'Connection error. Please try again.',
    },
    languageSwitchAria: 'Switch interface language',
  },
};
