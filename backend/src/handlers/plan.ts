import type { AuthSession, HttpRequest, PlanRequest, PlanResponse, HttpResponse, NextAction } from '../types';
import { getStore } from '../store';
import { json } from '../http';
import { YandexGPTProvider } from '../providers/yandexgpt';
import { prompts } from '../prompts';

export async function handlePlan(req: HttpRequest, session: AuthSession): Promise<HttpResponse> {
  const body = (req.body ?? {}) as PlanRequest;
  const horizon: 'today' | 'week' = body.horizon === 'week' ? 'week' : 'today';
  const items = await getStore().list(session.sub);

  if (items.length === 0) {
    const empty: PlanResponse = {
      generatedAt: new Date().toISOString(),
      horizon,
      nextActions: [],
      reasoning:
        body.locale === 'ru'
          ? 'Пока ничего не записано. Добавь задачи или заметки и попробуй снова.'
          : 'No items captured yet. Add a few tasks or notes, then try again.',
    };
    return json(200, empty);
  }

  const provider = new YandexGPTProvider();
  const { system, user } = prompts.plan(items, horizon, body.focus, body.locale);
  const parsed = await provider.completeJSON<{
    nextActions: NextAction[];
    reasoning?: string;
  }>({ system, user, model: 'pro', temperature: 0.3, maxTokens: 1500 });

  const limit = typeof body.limit === 'number' && body.limit > 0 ? body.limit : 5;
  const response: PlanResponse = {
    generatedAt: new Date().toISOString(),
    horizon,
    nextActions: (parsed.nextActions ?? []).slice(0, limit),
    reasoning: parsed.reasoning,
  };
  return json(200, response);
}
