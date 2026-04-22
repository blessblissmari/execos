import type { AuthSession, DecideRequest, DecideResponse, HttpRequest, HttpResponse } from '../types';
import { json } from '../http';
import { YandexGPTProvider } from '../providers/yandexgpt';
import { prompts } from '../prompts';

export async function handleDecide(req: HttpRequest, _session: AuthSession): Promise<HttpResponse> {
  const body = (req.body ?? {}) as DecideRequest;
  if (!body.decision || typeof body.decision !== 'string' || !body.decision.trim()) {
    return json(400, { error: 'decision is required' });
  }

  const provider = new YandexGPTProvider();
  const { system, user } = prompts.decide(body.decision, body.context, body.options, body.locale);
  const parsed = await provider.completeJSON<{
    pros: string[];
    cons: string[];
    risks: string[];
    recommendation: string;
    confidence: 'low' | 'medium' | 'high';
  }>({ system, user, model: 'pro', temperature: 0.3, maxTokens: 1200 });

  const response: DecideResponse = {
    decision: body.decision,
    pros: parsed.pros ?? [],
    cons: parsed.cons ?? [],
    risks: parsed.risks ?? [],
    recommendation: parsed.recommendation ?? '',
    confidence: parsed.confidence ?? 'medium',
    generatedAt: new Date().toISOString(),
  };
  return json(200, response);
}
