import type { DailyRequest, DailyResponse, DailyBlock, HttpResponse } from '../types';
import { getStore } from '../store';
import { json } from '../http';
import { YandexGPTProvider } from '../providers/yandexgpt';
import { prompts } from '../prompts';

export async function handleDaily(body: unknown): Promise<HttpResponse> {
  const req = (body ?? {}) as DailyRequest;
  const date = typeof req.date === 'string' && req.date ? req.date : new Date().toISOString().slice(0, 10);
  const items = await getStore().list();

  if (items.length === 0) {
    const empty: DailyResponse = {
      date,
      summary:
        req.locale === 'ru'
          ? 'Пока ничего не записано — начни с добавления задач на сегодня во Входящие.'
          : "Nothing captured yet — start by adding today's intentions in the Inbox.",
      schedule: [],
      topPriorities: [],
      generatedAt: new Date().toISOString(),
    };
    return json(200, empty);
  }

  const provider = new YandexGPTProvider();
  const { system, user } = prompts.daily(items, date, req.focus, req.locale);
  const parsed = await provider.completeJSON<{
    summary: string;
    topPriorities: string[];
    schedule: DailyBlock[];
  }>({ system, user, model: 'pro', temperature: 0.4, maxTokens: 1500 });

  const response: DailyResponse = {
    date,
    summary: parsed.summary ?? '',
    topPriorities: (parsed.topPriorities ?? []).slice(0, 3),
    schedule: (parsed.schedule ?? []).slice(0, 8),
    generatedAt: new Date().toISOString(),
  };
  return json(200, response);
}
