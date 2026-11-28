import type { Locale } from '../i18n/translations';

export type ServiceCategory = 'all' | 'haircuts' | 'beard' | 'rituals';

export interface LocalizedText {
  ru: string;
  en: string;
}

export interface Branch {
  id: string;
  name: LocalizedText;
  district: LocalizedText;
  address: LocalizedText;
  landmark: LocalizedText;
  parking: LocalizedText;
  hours: LocalizedText;
  phone: string;
  chairsCount: number;
}

export interface ServiceItem {
  id: string;
  number: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: LocalizedText;
  name: LocalizedText;
  durationMinutes: number;
  priceSom: number;
  description: LocalizedText;
}

export interface MasterBarber {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  experienceYears: number;
  branchId: string;
  branchShort: LocalizedText;
  specialty: LocalizedText;
  bio: LocalizedText;
  image: string;
  unavailableSlots: string[];
}

export interface Testimonial {
  id: string;
  author: LocalizedText;
  role: LocalizedText;
  branchLabel: LocalizedText;
  quote: LocalizedText;
}

export interface BookingRecord {
  id: string;
  code: string;
  branchId: string;
  branchName: string;
  branchAddress: string;
  serviceId: string;
  serviceName: string;
  servicePriceSom: number;
  serviceDurationMinutes: number;
  barberId: string;
  barberName: string;
  dateISO: string;
  dateLabel: string;
  timeSlot: string;
  clientName: string;
  clientPhone: string;
  notes: string;
  createdAt: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_barbershop_interior_1795694175040.jpg';
export const RITUAL_IMAGE = '/src/assets/images/ritual_hot_towel_shave_1795694175963.jpg';

export const BRANCHES: Branch[] = [
  {
    id: 'razzakova',
    name: { ru: 'АСКА · Раззакова', en: 'ASKA · Razzakova' },
    district: { ru: 'Золотой квадрат', en: 'Golden Square' },
    address: { ru: 'ул. Раззакова, 32', en: '32 Razzakova St' },
    landmark: {
      ru: 'Напротив дубового сквера, ориентир — пересечение с ул. Киевской',
      en: 'Across from Oak Park, near the Kievskaya Street intersection',
    },
    parking: {
      ru: 'Выделенная гостевая парковка во внутреннем дворе (въезд под шлагбаум)',
      en: 'Private gated guest parking in the inner courtyard',
    },
    hours: { ru: 'Ежедневно, 10:00 — 22:00', en: 'Daily, 10:00 — 22:00' },
    phone: '+996 (555) 48-32-10',
    chairsCount: 6,
  },
  {
    id: 'ortosay',
    name: { ru: 'АСКА · Южные ворота', en: 'ASKA · South Gate' },
    district: { ru: 'Орто-Сай', en: 'Orto-Sai' },
    address: { ru: 'ул. Юнусалиева, 177/1', en: '177/1 Yunusalieva St' },
    landmark: {
      ru: 'В трех минутах от парка Победы, первый этаж клубного дома',
      en: 'Three minutes from Victory Park, ground floor of the residential club',
    },
    parking: {
      ru: 'Свободный паркинг вдоль фасада на 12 мест',
      en: 'Dedicated 12-space street parking directly along the facade',
    },
    hours: { ru: 'Ежедневно, 10:00 — 22:00', en: 'Daily, 10:00 — 22:00' },
    phone: '+996 (700) 48-32-10',
    chairsCount: 5,
  },
];

export const SERVICE_CATEGORIES: { id: ServiceCategory; label: LocalizedText }[] = [
  { id: 'all', label: { ru: 'Все услуги', en: 'All Services' } },
  { id: 'haircuts', label: { ru: 'Стрижки', en: 'Haircuts' } },
  { id: 'beard', label: { ru: 'Борода и бритьё', en: 'Beard & Shave' } },
  { id: 'rituals', label: { ru: 'Комплексы и уход', en: 'Rituals & Care' } },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'signature-haircut',
    number: '01',
    category: 'haircuts',
    categoryLabel: { ru: 'Стрижка', en: 'Haircut' },
    name: { ru: 'Фирменная мужская стрижка', en: 'Signature Men’s Haircut' },
    durationMinutes: 60,
    priceSom: 1600,
    description: {
      ru: 'Подбор формы по архитектуре черепа и направлению роста волос, работа ножницами Mizutani, мытьё головы и укладка матовыми средствами.',
      en: 'Tailored silhouette based on head structure and growth pattern, Mizutani scissor work, wash, and matte styling finish.',
    },
  },
  {
    id: 'executive-fade',
    number: '02',
    category: 'haircuts',
    categoryLabel: { ru: 'Стрижка', en: 'Haircut' },
    name: { ru: 'Стрижка машинкой и сведение Fade', en: 'Clipper Cut & Precision Fade' },
    durationMinutes: 50,
    priceSom: 1300,
    description: {
      ru: 'Плавный переход с точной проработкой висков и окантовки, охлаждающий тоник после процедуры и финальная укладка.',
      en: 'Seamless gradient fade with sharp temple and neckline detailing, cooling scalp tonic, and clean styling.',
    },
  },
  {
    id: 'royal-shave',
    number: '03',
    category: 'beard',
    categoryLabel: { ru: 'Бритьё', en: 'Shave' },
    name: { ru: 'Королевское бритьё опасной бритвой', en: 'Royal Straight-Razor Shave' },
    durationMinutes: 50,
    priceSom: 1300,
    description: {
      ru: 'Двухэтапное распаривание горячими полотенцами с эвкалиптом, плотная пена из помазка барсучьего ворса, чистое бритьё и ледяной компресс.',
      en: 'Two-stage eucalyptus hot-towel steam, rich badger-brush lather, single-blade Feather shave, and chilled stone compress.',
    },
  },
  {
    id: 'beard-architecture',
    number: '04',
    category: 'beard',
    categoryLabel: { ru: 'Борода', en: 'Beard' },
    name: { ru: 'Моделирование и архитектура бороды', en: 'Beard Architecture & Sculpting' },
    durationMinutes: 45,
    priceSom: 1200,
    description: {
      ru: 'Чёткая геометрия контура, выравнивание длины ножницами и триммером, проработка щёк и шеи шаветкой, питание маслом сандала.',
      en: 'Crisp cheek and neckline geometry finished with a straight razor, balanced length work, and warm sandalwood conditioning oil.',
    },
  },
  {
    id: 'aska-complex',
    number: '05',
    category: 'rituals',
    categoryLabel: { ru: 'Комплекс', en: 'Package' },
    name: { ru: 'Полный ритуал АСКА: стрижка и борода', en: 'Full ASKA Ritual: Haircut & Beard' },
    durationMinutes: 105,
    priceSom: 2500,
    description: {
      ru: 'Сочетание фирменной стрижки и моделирования бороды с распариванием, массажем кожи головы и стайлингом премиальной линейкой.',
      en: 'Signature haircut paired with full beard sculpting, hot-towel steam, tension-relief scalp massage, and luxury styling.',
    },
  },
  {
    id: 'father-son',
    number: '06',
    category: 'rituals',
    categoryLabel: { ru: 'Комплекс', en: 'Package' },
    name: { ru: 'Отец и сын (парная запись)', en: 'Father & Son (Dual Session)' },
    durationMinutes: 90,
    priceSom: 2600,
    description: {
      ru: 'Две параллельные стрижки в соседних креслах: спокойная мужская традиция и внимание к деталям для обоих гостей.',
      en: 'Two simultaneous haircuts in neighboring chairs—a calm family tradition with equal attention to detail.',
    },
  },
  {
    id: 'black-mask-detox',
    number: '07',
    category: 'rituals',
    categoryLabel: { ru: 'Уход', en: 'Skin Care' },
    name: { ru: 'Уход за кожей лица: паровой детокс и маска', en: 'Facial Steam Detox & Charcoal Mask' },
    durationMinutes: 40,
    priceSom: 1100,
    description: {
      ru: 'Мягкое очищение паром, энзимный пилинг, чёрная угольная маска и успокаивающая сыворотка после агрессивного бишкекского климата.',
      en: 'Gentle herbal steam, enzyme exfoliation, purifying black charcoal mask, and soothing recovery serum.',
    },
  },
  {
    id: 'camo-grey',
    number: '08',
    category: 'beard',
    categoryLabel: { ru: 'Уход', en: 'Tone' },
    name: { ru: 'Естественный камуфляж седины (волосы или борода)', en: 'Natural Grey Blending (Hair or Beard)' },
    durationMinutes: 35,
    priceSom: 1400,
    description: {
      ru: 'Безаммиачное тонирование натурального оттенка без резкой границы отрастания: освежает образ за полчаса.',
      en: 'Ammonia-free natural pigment blending with zero harsh regrowth lines—refreshes your look in 35 minutes.',
    },
  },
];

export const MASTERS: MasterBarber[] = [
  {
    id: 'erlan',
    name: { ru: 'Эрлан Токтосунов', en: 'Erlan Toktosunov' },
    role: { ru: 'Арт-директор и основатель', en: 'Art Director & Founder' },
    experienceYears: 9,
    branchId: 'razzakova',
    branchShort: { ru: 'ул. Раззакова, 32', en: '32 Razzakova St' },
    specialty: {
      ru: 'Архитектурные стрижки ножницами и классика',
      en: 'Architectural scissor cuts & classic tailoring',
    },
    bio: {
      ru: 'Проходил стажировку в Алматы и Стамбуле. Специализируется на длинных и средних мужских формах, которые держат силуэт 4–5 недель без сложной укладки.',
      en: 'Trained in Almaty and Istanbul. Specializes in medium and longer tailored cuts that hold their shape for 4–5 weeks effortlessly.',
    },
    image: '/src/assets/images/barber_portrait_erlan_1795694175259.jpg',
    unavailableSlots: ['12:00', '16:30'],
  },
  {
    id: 'daniyar',
    name: { ru: 'Данияр Исаков', en: 'Daniyar Isakov' },
    role: { ru: 'Топ-барбер', en: 'Senior Barber' },
    experienceYears: 6,
    branchId: 'razzakova',
    branchShort: { ru: 'ул. Раззакова, 32', en: '32 Razzakova St' },
    specialty: {
      ru: 'Скин-фейд, текстурные кропы и чёткая геометрия',
      en: 'Skin fades, textured crops & sharp geometry',
    },
    bio: {
      ru: 'Работает с жёстким азиатским и плотным волосом любой сложности. Точные переходы и безупречная окантовка для делового и повседневного ритма.',
      en: 'Expert with dense and coarse Central Asian hair textures. Delivers seamless tapers and clean linework for business and daily wear.',
    },
    image: '/src/assets/images/barber_portrait_daniyar_1795694175325.jpg',
    unavailableSlots: ['10:30', '15:00'],
  },
  {
    id: 'azamat',
    name: { ru: 'Азамат Кадыров', en: 'Azamat Kadyrov' },
    role: { ru: 'Мастер бритья и бороды', en: 'Beard & Straight-Razor Master' },
    experienceYears: 8,
    branchId: 'ortosay',
    branchShort: { ru: 'ул. Юнусалиева, 177/1', en: '177/1 Yunusalieva St' },
    specialty: {
      ru: 'Опасное бритьё, борода и восстанавливающие ритуалы',
      en: 'Wet straight-razor shaves, beard design & skin recovery',
    },
    bio: {
      ru: 'Эксперт по влажному бритью с горячими полотенцами и подбору уходовой косметики для чувствительной кожи. Ведёт филиал в Орто-Сае.',
      en: 'Specialist in traditional hot-towel wet shaves and sensitive-skin grooming routines. Leads our Orto-Sai lounge.',
    },
    image: '/src/assets/images/barber_portrait_azamat_1795694176193.jpg',
    unavailableSlots: ['13:30', '18:00'],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    author: { ru: 'Тимур Асаналиев', en: 'Timur Asanaliev' },
    role: {
      ru: 'Архитектор, бюро «Ала-Тоо Проект»',
      en: 'Principal Architect, Ala-Too Project Bureau',
    },
    branchLabel: {
      ru: 'Гость филиала на Раззакова с 2023 года',
      en: 'Razzakova guest since 2023',
    },
    quote: {
      ru: 'Раньше перед важной презентацией приходилось укладывать волосы по двадцать минут. После работы Эрлана стрижка ложится сама даже на четвёртой неделе, а час в кресле ощущается как полноценная перезагрузка.',
      en: 'Before important client presentations I used to spend twenty minutes styling my hair. After Erlan’s scissor work, the cut falls naturally even in week four, and an hour in the chair feels like a real reset.',
    },
  },
  {
    id: 't2',
    author: { ru: 'Бектур Султанов', en: 'Bektur Sultanov' },
    role: {
      ru: 'Директор по развитию, финансовый сектор',
      en: 'Director of Business Development, Finance Sector',
    },
    branchLabel: {
      ru: 'Гость филиала в Орто-Сае',
      en: 'Orto-Sai lounge regular',
    },
    quote: {
      ru: 'Ценю тишину, пунктуальность и отсутствие навязчивых разговоров. На Юнусалиева всегда свободная парковка, стерильный инструмент в крафт-пакете вскрывают при тебе, а горный чай подают без лишней суеты.',
      en: 'I value quiet focus, punctuality, and zero small-talk pressure. Yunusalieva always has open parking, sealed autoclave pouches are opened right in front of you, and mountain tea arrives effortlessly.',
    },
  },
];

export const STUDIO_PILLARS: {
  number: string;
  title: LocalizedText;
  description: LocalizedText;
}[] = [
  {
    number: '01',
    title: { ru: 'Трёхэтапная стерилизация', en: 'Three-Stage Sterilization' },
    description: {
      ru: 'Ультразвуковая очистка, дезраствор и автоклав. Инструмент вскрывается из запечатанного крафт-пакета перед гостем.',
      en: 'Ultrasonic bath, medical disinfection, and autoclave cycle. Every instrument pouch is unsealed at your chair.',
    },
  },
  {
    number: '02',
    title: { ru: 'Японская сталь и косметика', en: 'Japanese Steel & Apothecary' },
    description: {
      ru: 'Ножницы Mizutani, сменные одноразовые лезвия Feather для каждого клиента и уходовые линии из Великобритании и Италии.',
      en: 'Mizutani shears, single-use Feather blades for every guest, and botanical grooming lines from the UK and Italy.',
    },
  },
  {
    number: '03',
    title: { ru: 'Тишина и горный чай', en: 'Calm Acoustics & Tea Bar' },
    description: {
      ru: 'Изолированные кресла с шагом 2,2 метра, спешелти-эспрессо или настой высокогорного чабреца к каждому визиту.',
      en: 'Spacious 2.2m station spacing, specialty espresso, or high-altitude Kyrgyz wild thyme tea with every visit.',
    },
  },
  {
    number: '04',
    title: { ru: 'Пунктуальность до минуты', en: 'On-Time Precision' },
    description: {
      ru: 'Записываем без накладок и ожидания в очереди: в центре и Орто-Сае для гостей предусмотрена парковка.',
      en: 'Scheduled with zero overlap and zero waiting room delays, backed by dedicated guest parking at both branches.',
    },
  },
];

export const TIME_SLOTS = [
  '10:00',
  '11:00',
  '12:00',
  '13:30',
  '15:00',
  '16:30',
  '18:00',
  '19:30',
  '20:30',
];

export function formatSom(amount: number, locale: Locale = 'ru'): string {
  const formatted = amount.toLocaleString(locale === 'en' ? 'en-US' : 'ru-RU');
  return locale === 'en' ? `${formatted} KGS` : `${formatted} сом`;
}

export function getUpcomingDays(
  count = 7,
  locale: Locale = 'ru'
): { iso: string; label: string; shortDay: string; dayNum: string }[] {
  const days: { iso: string; label: string; shortDay: string; dayNum: string }[] = [];
  const base = new Date();
  const weekdays =
    locale === 'en'
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const months =
    locale === 'en'
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

  const todayWord = locale === 'en' ? 'Today' : 'Сегодня';
  const tomorrowWord = locale === 'en' ? 'Tomorrow' : 'Завтра';

  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    const shortDay = i === 0 ? todayWord : i === 1 ? tomorrowWord : weekdays[d.getDay()];
    const dayNum = `${d.getDate()} ${months[d.getMonth()]}`;
    const label =
      i === 0
        ? `${todayWord}, ${dayNum}`
        : i === 1
          ? `${tomorrowWord}, ${dayNum}`
          : `${weekdays[d.getDay()]}, ${dayNum}`;
    days.push({ iso, label, shortDay, dayNum });
  }
  return days;
}
