import type { Item, Locale } from './types';

/**
 * Centralized prompt registry for ExecOS.
 * All prompts sent to YandexGPT live here so they can be audited and iterated on.
 */

const SYSTEM_EN = `You are ExecOS, a calm, high-signal executive assistant.
You help humans capture intent, think clearly, and execute. You are concise,
structured, and never flattering. You always return valid JSON when asked.`;

const SYSTEM_RU = `Ты — ExecOS, спокойный и точный исполнительный ассистент.
Помогаешь человеку фиксировать намерения, ясно мыслить и исполнять.
Всегда лаконичен, структурирован, без лести. Всегда возвращаешь валидный JSON,
когда об этом просят. Текстовые поля JSON заполняй на русском языке.`;

export const SYSTEM_PERSONA = SYSTEM_EN;

function systemFor(locale?: Locale): string {
  return locale === 'ru' ? SYSTEM_RU : SYSTEM_EN;
}

function languageHint(locale?: Locale): string {
  return locale === 'ru'
    ? '\nЯЗЫК ОТВЕТА: русский. Все строковые значения JSON — на русском.'
    : '';
}

function renderItems(items: Item[], limit = 40): string {
  const recent = items.slice(0, limit);
  if (recent.length === 0) return '(no items)';
  return recent
    .map(
      (i) =>
        `- [${i.kind}] (${i.id}) ${i.content}` +
        (i.tags.length ? `  #${i.tags.join(' #')}` : '') +
        `  (${i.createdAt})`,
    )
    .join('\n');
}

export const prompts = {
  plan: (items: Item[], horizon: 'today' | 'week', focus?: string, locale?: Locale) => ({
    system: systemFor(locale),
    user: `Given the user's captured items below, generate the most leveraged next actions for ${horizon}${
      focus ? ` with a focus on "${focus}"` : ''
    }.

ITEMS:
${renderItems(items)}

Return STRICT JSON with this shape:
{
  "nextActions": [
    {
      "title": "string",
      "why": "one sentence why this matters now",
      "priority": "low" | "medium" | "high",
      "estimateMinutes": number,
      "relatedItemIds": ["id", ...]
    }
  ],
  "reasoning": "2-3 sentence summary of your thinking"
}

Rules:
- Max 5 actions. Ruthlessly prioritize.
- Use ONLY ids that appear in ITEMS for relatedItemIds.
- Output JSON only, no markdown fences.${languageHint(locale)}`,
  }),

  decide: (decision: string, context?: string, options?: string[], locale?: Locale) => ({
    system: systemFor(locale),
    user: `Analyze this decision:

DECISION: ${decision}
${context ? `CONTEXT: ${context}` : ''}
${options && options.length ? `OPTIONS: ${options.map((o, i) => `${i + 1}. ${o}`).join('; ')}` : ''}

Return STRICT JSON:
{
  "pros": ["..."],
  "cons": ["..."],
  "risks": ["..."],
  "recommendation": "one clear recommended action",
  "confidence": "low" | "medium" | "high"
}

Rules:
- 3-5 items per list. Be specific, not generic.
- Surface non-obvious second-order risks.
- Output JSON only, no markdown fences.${languageHint(locale)}`,
  }),

  daily: (items: Item[], date: string, focus?: string, locale?: Locale) => ({
    system: systemFor(locale),
    user: `Build a realistic daily execution plan for ${date}${
      focus ? ` with focus "${focus}"` : ''
    } based on these items:

${renderItems(items)}

Return STRICT JSON:
{
  "summary": "2-3 sentence framing of the day",
  "topPriorities": ["string", "string", "string"],
  "schedule": [
    { "time": "09:00", "title": "string", "notes": "string (optional)" }
  ]
}

Rules:
- 4-7 schedule blocks between 08:00 and 19:00.
- 3 top priorities max.
- Output JSON only, no markdown fences.${languageHint(locale)}`,
  }),
};
