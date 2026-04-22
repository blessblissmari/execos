import type { DecideRequest, DecideResponse, HttpResponse } from '../types';
import { json } from '../http';
import { YandexGPTProvider } from '../providers/yandexgpt';
import { prompts } from '../prompts';

export async function handleDecide(body: unknown): Promise<HttpResponse> {
  const req = (body ?? {}) as DecideRequest;
  if (!req.decision || typeof req.decision !== 'string' || !req.decision.trim()) {
    return json(400, { error: 'decision is required' });
  }

  const provider = new YandexGPTProvider();
  const { system, user } = prompts.decide(req.decision, req.context, req.options, req.locale);
  const parsed = await provider.completeJSON<{
    pros: string[];
    cons: string[];
    risks: string[];
    recommendation: string;
    confidence: 'low' | 'medium' | 'high';
  }>({ system, user, model: 'pro', temperature: 0.3, maxTokens: 1200 });

  const response: DecideResponse = {
    decision: req.decision,
    pros: parsed.pros ?? [],
    cons: parsed.cons ?? [],
    risks: parsed.risks ?? [],
    recommendation: parsed.recommendation ?? '',
    confidence: parsed.confidence ?? 'medium',
    generatedAt: new Date().toISOString(),
  };
  return json(200, response);
}
