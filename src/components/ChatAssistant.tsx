import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface ChatAssistantProps {
  locale: Locale;
  onOpenBooking: () => void;
}

export function ChatAssistant({ locale, onOpenBooking }: ChatAssistantProps) {
  const t = TRANSLATIONS[locale];
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput('');
    setErrorText('');
    setIsLoading(true);

    try {
      const apiMessages = nextHistory.map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, locale }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorText(data.error || t.chat.fetchError);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
    } catch {
      setErrorText(t.chat.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen ? (
        <section
          aria-label={t.chat.sectionAria}
          className="w-[calc(100vw-2.5rem)] sm:w-[400px] h-[520px] max-h-[82vh] bg-[#121210] border border-white/[0.12] rounded-lg shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3.5 border-b border-white/[0.08] bg-[#161513] flex items-center justify-between gap-3 shrink-0">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F4F1EA] leading-tight">
                {t.chat.title}
              </h2>
              <p className="text-[11px] text-[#9C968B]">{t.chat.subtitle}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenBooking();
                }}
                className="px-2.5 py-1.5 text-xs font-medium text-[#C69C6D] border border-[#C69C6D]/40 rounded hover:bg-[#C69C6D] hover:text-[#0C0C0B] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.chat.bookBtn}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.chat.closeAria}
                className="w-9 h-9 flex items-center justify-center rounded text-[#A8A298] hover:text-[#F4F1EA] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            <div className="flex justify-start">
              <div className="max-w-[85%] px-3.5 py-2.5 rounded-lg text-sm leading-relaxed bg-[#1B1A17] border border-white/[0.08] text-[#E5E0D5]">
                {t.chat.welcome}
              </div>
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-lg text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#C69C6D] text-[#0C0C0B] font-medium'
                      : 'bg-[#1B1A17] border border-white/[0.08] text-[#E5E0D5]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {messages.length === 0 && !isLoading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] text-[#9C968B]">{t.chat.quickPromptsTitle}</p>
                {t.chat.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3 py-2 text-xs text-[#D5CFC4] bg-[#161513] border border-white/[0.08] rounded-md hover:border-[#C69C6D]/60 hover:text-[#F4F1EA] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-lg bg-[#1B1A17] border border-white/[0.08] text-xs text-[#9C968B]">
                  {t.chat.typing}
                </div>
              </div>
            )}

            {errorText && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#2A1A1A] border border-[#C87A7A]/40 text-xs text-[#F2B8B8]"
              >
                {errorText}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-white/[0.08] bg-[#161513] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              aria-label={t.chat.inputAria}
              disabled={isLoading}
              className="flex-1 h-10 px-3 bg-[#10100E] border border-white/[0.1] rounded-md text-sm text-[#F4F1EA] placeholder:text-[#6D685F] focus:outline-none focus:border-[#C69C6D] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label={t.chat.sendAria}
              className="w-10 h-10 flex items-center justify-center bg-[#C69C6D] text-[#0C0C0B] rounded-md hover:bg-[#D4AE82] disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t.chat.openAria}
          className="h-12 px-4 bg-[#151412] border border-[#C69C6D]/60 text-[#F4F1EA] rounded-md shadow-xl hover:border-[#C69C6D] hover:bg-[#1C1A17] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
        >
          <MessageSquare className="w-4 h-4 text-[#C69C6D] shrink-0" />
          <span className="text-sm font-medium whitespace-nowrap">{t.chat.buttonLabel}</span>
        </button>
      )}
    </div>
  );
}
