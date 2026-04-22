import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'ru' | 'en';

type Dict = Record<string, string>;

const RU: Dict = {
  // brand
  'brand.name': 'ExecOS',
  'brand.tagline': 'Операционная система для людей',
  'brand.footer': 'На базе YandexGPT.\nВсе AI-вызовы на сервере.',

  // nav
  'nav.dashboard': 'Сегодня',
  'nav.inbox': 'Входящие',
  'nav.daily': 'План дня',
  'nav.decision': 'Решить',

  // dashboard
  'dashboard.title': 'Сегодня',
  'dashboard.generate': 'Собрать AI-план',
  'dashboard.generating': 'Думаю…',
  'dashboard.section.capture': 'Захват',
  'dashboard.section.recent': 'Недавнее',
  'dashboard.section.suggestions': 'AI-подсказки',
  'dashboard.empty.capture': 'Запиши что-нибудь, чтобы начать.',
  'dashboard.empty.noplan': 'Нажми «Собрать AI-план», чтобы получить следующие действия на основе записей.',
  'dashboard.thinking': 'Анализ твоих записей в YandexGPT-pro…',

  // inbox
  'inbox.title': 'Входящие',
  'inbox.subtitle': 'Память. Всё, что ты фиксируешь, живёт здесь.',
  'inbox.section.capture': 'Захват',
  'inbox.section.memory': 'Память',
  'inbox.filter.all': 'Все',
  'inbox.filter.task': 'Задачи',
  'inbox.filter.note': 'Заметки',
  'inbox.filter.idea': 'Идеи',
  'inbox.loading': 'Загрузка…',
  'inbox.empty': 'Пока пусто.',

  // daily
  'daily.title': 'План дня',
  'daily.subtitle': 'Собери всё в один реалистичный план на день.',
  'daily.focus.placeholder': 'Фокус на сегодня (опционально) — например, «выпустить v1 Входящих»',
  'daily.generate': 'Сформировать день',
  'daily.generating': 'Планирую…',
  'daily.section.priorities': 'Главные приоритеты',
  'daily.section.schedule': 'Расписание',
  'daily.empty.schedule': 'Расписание не получено.',

  // decision
  'decision.title': 'Решить',
  'decision.subtitle': 'Опиши решение — получи плюсы, минусы, риски и рекомендацию.',
  'decision.label.decision': 'Решение',
  'decision.placeholder.decision': 'Например: Поднимать ли seed-раунд сейчас или 6 месяцев бутстрэпа?',
  'decision.label.context': 'Контекст (опционально)',
  'decision.placeholder.context': 'Фон, ограничения, ставки…',
  'decision.label.options': 'Варианты (опционально, по одному на строке)',
  'decision.placeholder.options': 'Поднять сейчас\nБутстрэпить ещё 6 месяцев\nПоднять меньший ангельский',
  'decision.analyze': 'Проанализировать через YandexGPT',
  'decision.analyzing': 'Анализирую…',
  'decision.result': 'Результат',
  'decision.confidence': 'уверенность',
  'decision.section.pros': 'Плюсы',
  'decision.section.cons': 'Минусы',
  'decision.section.risks': 'Риски',
  'decision.section.recommended': 'Рекомендуемое действие',

  // quick capture
  'capture.placeholder': 'Запиши что угодно — задачу, заметку, идею…',
  'capture.placeholder.long': 'Что у тебя на уме?',
  'capture.kind.task': 'Задача',
  'capture.kind.note': 'Заметка',
  'capture.kind.idea': 'Идея',
  'capture.tags.placeholder': 'теги (через запятую)',
  'capture.button': 'Добавить',
  'capture.saving': 'Сохраняю…',

  // item list
  'item.justnow': 'только что',
  'item.m.ago': 'м назад',
  'item.h.ago': 'ч назад',
  'item.d.ago': 'д назад',

  // common
  'confidence.low': 'низкая',
  'confidence.medium': 'средняя',
  'confidence.high': 'высокая',
  'priority.low': 'низкий',
  'priority.medium': 'средний',
  'priority.high': 'высокий',
  'lang.toggle.label': 'Язык',
};

const EN: Dict = {
  'brand.name': 'ExecOS',
  'brand.tagline': 'Operating System for Humans',
  'brand.footer': 'Powered by YandexGPT.\nAll AI runs server-side.',

  'nav.dashboard': 'Today',
  'nav.inbox': 'Inbox',
  'nav.daily': 'Daily Plan',
  'nav.decision': 'Decide',

  'dashboard.title': 'Today',
  'dashboard.generate': 'Generate AI plan',
  'dashboard.generating': 'Thinking…',
  'dashboard.section.capture': 'Capture',
  'dashboard.section.recent': 'Recent',
  'dashboard.section.suggestions': 'AI Suggestions',
  'dashboard.empty.capture': 'Capture something to get started.',
  'dashboard.empty.noplan': 'Click Generate AI plan to get your next actions based on everything you\'ve captured.',
  'dashboard.thinking': 'Reasoning over your items with YandexGPT-pro…',

  'inbox.title': 'Inbox',
  'inbox.subtitle': 'Memory. Everything you capture lives here.',
  'inbox.section.capture': 'Capture',
  'inbox.section.memory': 'Memory',
  'inbox.filter.all': 'All',
  'inbox.filter.task': 'Tasks',
  'inbox.filter.note': 'Notes',
  'inbox.filter.idea': 'Ideas',
  'inbox.loading': 'Loading…',
  'inbox.empty': 'Nothing here yet.',

  'daily.title': 'Daily Plan',
  'daily.subtitle': 'Synthesize everything into a single, realistic execution plan.',
  'daily.focus.placeholder': "Focus for today (optional) — e.g. 'ship v1 of Inbox'",
  'daily.generate': 'Generate day',
  'daily.generating': 'Planning…',
  'daily.section.priorities': 'Top priorities',
  'daily.section.schedule': 'Schedule',
  'daily.empty.schedule': 'No schedule returned.',

  'decision.title': 'Decide',
  'decision.subtitle': 'Describe the decision — get pros, cons, risks, and a recommendation.',
  'decision.label.decision': 'Decision',
  'decision.placeholder.decision': 'e.g. Should I raise a seed round now or bootstrap for 6 more months?',
  'decision.label.context': 'Context (optional)',
  'decision.placeholder.context': 'Relevant background, constraints, stakes…',
  'decision.label.options': 'Options (optional, one per line)',
  'decision.placeholder.options': 'Raise now\nBootstrap 6 more months\nRaise a smaller angel round',
  'decision.analyze': 'Analyze with YandexGPT',
  'decision.analyzing': 'Analyzing…',
  'decision.result': 'Result',
  'decision.confidence': 'confidence',
  'decision.section.pros': 'Pros',
  'decision.section.cons': 'Cons',
  'decision.section.risks': 'Risks',
  'decision.section.recommended': 'Recommended action',

  'capture.placeholder': 'Capture anything — task, note, idea…',
  'capture.placeholder.long': "What's on your mind?",
  'capture.kind.task': 'Task',
  'capture.kind.note': 'Note',
  'capture.kind.idea': 'Idea',
  'capture.tags.placeholder': 'tags (comma-separated)',
  'capture.button': 'Capture',
  'capture.saving': 'Saving…',

  'item.justnow': 'just now',
  'item.m.ago': 'm ago',
  'item.h.ago': 'h ago',
  'item.d.ago': 'd ago',

  'confidence.low': 'low',
  'confidence.medium': 'medium',
  'confidence.high': 'high',
  'priority.low': 'low',
  'priority.medium': 'medium',
  'priority.high': 'high',
  'lang.toggle.label': 'Language',
};

const DICTS: Record<Locale, Dict> = { ru: RU, en: EN };

interface I18nContextValue {
  locale: Locale;
  t: (key: string) => string;
  setLocale: (l: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem('execos.locale');
    if (stored === 'ru' || stored === 'en') return stored;
  } catch {
    /* noop */
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'ru';
  return browser.startsWith('ru') ? 'ru' : 'ru'; // default RU — product is Russia-first
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem('execos.locale', l);
    } catch {
      /* noop */
    }
    if (typeof document !== 'undefined') document.documentElement.lang = l;
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback(
    (key: string) => {
      const dict = DICTS[locale];
      return dict[key] ?? DICTS.en[key] ?? key;
    },
    [locale],
  );

  const value = useMemo(() => ({ locale, t, setLocale }), [locale, t, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

export function formatAgo(iso: string, t: (k: string) => string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return t('item.justnow');
  if (mins < 60) return `${mins}${t('item.m.ago')}`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}${t('item.h.ago')}`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}${t('item.d.ago')}`;
  return d.toLocaleDateString();
}
