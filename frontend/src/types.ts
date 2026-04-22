export type ItemKind = 'task' | 'note' | 'idea';
export type AuthProvider = 'anon' | 'yandex';

export interface Item {
  id: string;
  userId?: string;
  kind: ItemKind;
  content: string;
  tags: string[];
  createdAt: string;
  completedAt?: string;
  source?: string;
}

export interface User {
  id: string;
  provider: AuthProvider;
  email?: string;
  name?: string;
  avatarUrl?: string;
  createdAt: string;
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

export interface DecideResponse {
  decision: string;
  pros: string[];
  cons: string[];
  risks: string[];
  recommendation: string;
  confidence: 'low' | 'medium' | 'high';
  generatedAt: string;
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
