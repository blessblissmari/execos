import fetch from 'node-fetch';
import { loadConfig, requireYandexConfig } from '../config';

export type YandexModel = 'lite' | 'pro';

export interface CompletionOptions {
  system: string;
  user: string;
  model?: YandexModel;
  temperature?: number;
  maxTokens?: number;
}

interface YandexCompletionResponse {
  result: {
    alternatives: Array<{
      message: { role: string; text: string };
      status: string;
    }>;
    usage?: { inputTextTokens?: string; completionTokens?: string; totalTokens?: string };
    modelVersion?: string;
  };
}

/**
 * YandexGPT provider.
 * Supports yandexgpt-lite (fast) and yandexgpt (pro / deep reasoning).
 * Docs: https://yandex.cloud/en/docs/foundation-models/concepts/yandexgpt/
 */
export class YandexGPTProvider {
  private config = loadConfig();

  constructor() {
    requireYandexConfig(this.config);
  }

  private modelUri(model: YandexModel): string {
    const modelName =
      model === 'lite' ? this.config.yandex.modelLite : this.config.yandex.modelPro;
    return `gpt://${this.config.yandex.folderId}/${modelName}`;
  }

  private authHeader(): string {
    const key = this.config.yandex.apiKey;
    // Yandex accepts either IAM tokens (Bearer) or API keys (Api-Key).
    // Heuristic: IAM tokens are long and typically start with "t1." when short-lived.
    if (key.startsWith('t1.') || key.startsWith('Bearer ')) {
      return key.startsWith('Bearer ') ? key : `Bearer ${key}`;
    }
    return `Api-Key ${key}`;
  }

  async complete(opts: CompletionOptions): Promise<string> {
    // Normalize base URL — some envs set it with a trailing /v1 or /foundationModels/v1.
    const base = this.config.yandex.baseUrl
      .replace(/\/+$/, '')
      .replace(/\/foundationModels(\/v\d+)?$/, '')
      .replace(/\/v\d+$/, '');
    const url = `${base}/foundationModels/v1/completion`;
    const body = {
      modelUri: this.modelUri(opts.model ?? 'lite'),
      completionOptions: {
        stream: false,
        temperature: opts.temperature ?? 0.3,
        maxTokens: String(opts.maxTokens ?? 2000),
      },
      messages: [
        { role: 'system', text: opts.system },
        { role: 'user', text: opts.user },
      ],
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: this.authHeader(),
        'Content-Type': 'application/json',
        'x-folder-id': this.config.yandex.folderId,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`YandexGPT error ${res.status}: ${text}`);
    }

    const data = (await res.json()) as YandexCompletionResponse;
    const first = data.result?.alternatives?.[0]?.message?.text;
    if (!first) {
      throw new Error('YandexGPT returned no completion');
    }
    return first;
  }

  async completeJSON<T>(opts: CompletionOptions): Promise<T> {
    const text = await this.complete(opts);
    return parseJSONLoose<T>(text);
  }
}

/**
 * Tolerant JSON parser — strips ```json fences and trims whitespace.
 */
export function parseJSONLoose<T>(raw: string): T {
  let s = raw.trim();
  if (s.startsWith('```')) {
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  }
  const firstBrace = s.indexOf('{');
  const firstBracket = s.indexOf('[');
  const start =
    firstBrace === -1
      ? firstBracket
      : firstBracket === -1
      ? firstBrace
      : Math.min(firstBrace, firstBracket);
  if (start > 0) s = s.slice(start);
  try {
    return JSON.parse(s) as T;
  } catch (e) {
    throw new Error(`Failed to parse YandexGPT JSON response: ${(e as Error).message}\nRaw: ${raw.slice(0, 500)}`);
  }
}
