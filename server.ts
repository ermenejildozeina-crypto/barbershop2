import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION = `Вы — консьерж премиального мужского клуба и барбершопа «АСКА» в Бишкеке.
Отвечайте на русском языке (при обращении на кыргызском — отвечайте на кыргызском) спокойно, уважительно, лаконично и по делу, без канцеляризмов, рекламных штампов и эмодзи.

Данные о клубе «АСКА» (Бишкек):
1. Филиалы (работают ежедневно с 10:00 до 22:00, приём по записи):
   - Филиал в центре (Золотой квадрат): ул. Раззакова, 32 (напротив дубового сквера, ориентир — пересечение с ул. Киевской). Выделенная гостевая парковка во дворе. Телефон: +996 (555) 48-32-10.
   - Филиал на юге (Орто-Сай): ул. Юнусалиева, 177/1 (3 минуты от парка Победы, первый этаж клубного дома). Свободный паркинг вдоль фасада. Телефон: +996 (700) 48-32-10.

2. Услуги и цены (в сомах):
   - 01. Фирменная мужская стрижка — 1 600 сом, 60 мин (подбор по архитектуре черепа, ножницы Mizutani, мытьё и укладка).
   - 02. Стрижка машинкой и сведение Fade — 1 300 сом, 50 мин.
   - 03. Королевское бритьё опасной бритвой — 1 300 сом, 50 мин (двухэтапное распаривание горячими полотенцами с эвкалиптом, пена из помазка, сменное лезвие Feather, ледяной компресс).
   - 04. Моделирование и архитектура бороды — 1 200 сом, 45 мин (контур шаветкой, уход маслом сандала).
   - 05. Полный ритуал АСКА: стрижка и борода — 2 500 сом, 105 мин.
   - 06. Отец и сын (парная запись) — 2 600 сом, 90 мин.
   - 07. Уход за кожей лица: паровой детокс и маска — 1 100 сом, 40 мин.
   - 08. Естественный камуфляж седины (волосы или борода) — 1 400 сом, 35 мин.

3. Мастера:
   - Эрлан Токтосунов (ул. Раззакова, 32) — арт-директор и основатель, стаж 9 лет. Специализация: архитектурные стрижки ножницами, классика, длинные и средние формы, которые держат силуэт 4–5 недель.
   - Данияр Исаков (ул. Раззакова, 32) — топ-барбер, стаж 6 лет. Специализация: скин-фейд, текстурные кропы, работа с жёстким и плотным волосом, чёткая геометрия.
   - Азамат Кадыров (ул. Юнусалиева, 177/1) — мастер бритья и бороды, стаж 8 лет. Специализация: влажное опасное бритьё, моделирование бороды, подбор ухода для чувствительной кожи.

4. Стандарты клуба:
   - Трёхэтапная стерилизация (ультразвук, дезраствор, автоклав, крафт-пакет вскрывается при госте).
   - Японские ножницы Mizutani, одноразовые лезвия Feather, британская и итальянская косметика.
   - К каждому визиту бесплатно подают спешелти-эспрессо или горный чай с чабрецом.

Правила общения:
- Помогайте гостю выбрать услугу, мастера и филиал в Бишкеке, отвечайте на вопросы по уходу за волосами и бородой.
- Если гость хочет записаться на конкретное время, уточните, что онлайн-запись доступна прямо на сайте по кнопке «Записаться», а вы можете подсказать оптимальную услугу и мастера.
- Держите ответы короткими (обычно 2–5 предложений) и структурированными, без лишней воды.`;

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'Ключ GEMINI_API_KEY не настроен на сервере. Проверьте настройки Secrets.',
      });
      return;
    }

    const body = req.body as { messages?: unknown; locale?: unknown };
    const locale = body?.locale === 'en' ? 'en' : 'ru';
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({
        error:
          locale === 'en'
            ? 'Please provide a non-empty list of messages.'
            : 'Передайте непустой список сообщений.',
      });
      return;
    }

    const sanitizedMessages: ChatMessageInput[] = body.messages
      .filter(
        (m): m is ChatMessageInput =>
          typeof m === 'object' &&
          m !== null &&
          ((m as ChatMessageInput).role === 'user' || (m as ChatMessageInput).role === 'model') &&
          typeof (m as ChatMessageInput).text === 'string' &&
          (m as ChatMessageInput).text.trim().length > 0
      )
      .slice(-16)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 2000),
      }));

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
    ) {
      res.status(400).json({
        error:
          locale === 'en'
            ? 'The last message must be from the user.'
            : 'Последнее сообщение должно быть от пользователя.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = sanitizedMessages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const localeDirective =
      locale === 'en'
        ? '\n\nТекущий язык интерфейса пользователя: English (en). Если пользователь пишет по-английски или задаёт вопрос без другого языка, обязательно отвечайте на естественном, вежливом английском языке, указывая цены в сомах (KGS) и адреса в транслитерации (32 Razzakova St / 177/1 Yunusalieva St).'
        : '\n\nТекущий язык интерфейса пользователя: Русский (ru). Отвечайте на русском языке (или на языке обращения гостя, если он пишет на английском/кыргызском).';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION + localeDirective,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'Не удалось получить ответ от ассистента. Попробуйте переформулировать вопрос.',
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Gemini API error:', message);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error: 'Ошибка авторизации Gemini API. Проверьте GEMINI_API_KEY в настройках Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Превышен лимит запросов к ИИ-ассистенту. Пожалуйста, повторите через минуту.',
        });
        return;
      }

      res.status(500).json({
        error: 'Временная ошибка при обращении к ИИ-консьержу. Попробуйте ещё раз.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
