export type ItemKind = 'task' | 'note' | 'idea';
export type Locale = 'ru' | 'en';

export interface Item {
  id: string;
  kind: ItemKind;
  content: string;
  tags: string[];
  createdAt: string;
  completedAt?: string;
  source?: string;
}

export interface CaptureRequest {
  kind?: ItemKind;
  content: string;
  tags?: string[];
  source?: string;
}

export interface PlanRequest {
  horizon?: 'today' | 'week';
  focus?: string;
  limit?: number;
  locale?: Locale;
}

export interface PlanResponse {
  generatedAt: string;
  horizon: 'today' | 'week';
  nextActions: NextAction[];
  reasoning?: string;
}

export interface NextAction {
  title: string;
  why: string;
  priority: 'low' | 'medium' | 'high';
  estimateMinutes?: number;
  relatedItemIds?: string[];
}

export interface DecideRequest {
  decision: string;
  context?: string;
  options?: string[];
  locale?: Locale;
}

export interface DecideResponse {
  decision: string;
  pros: string[];
  cons: string[];
  risks: string[];
  recommendation: string;
  confidence: 'low' | 'medium' | 'high';
  generatedAt: string;
}

export interface DailyRequest {
  date?: string;
  focus?: string;
  locale?: Locale;
}

export interface DailyResponse {
  date: string;
  summary: string;
  schedule: DailyBlock[];
  topPriorities: string[];
  generatedAt: string;
}

export interface DailyBlock {
  time: string;
  title: string;
  notes?: string;
}

export interface HttpRequest {
  method: string;
  path: string;
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | undefined>;
  body: unknown;
}

export interface HttpResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
  isBase64Encoded?: boolean;
}
