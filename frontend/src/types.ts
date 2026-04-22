export type ItemKind = 'task' | 'note' | 'idea';

export interface Item {
  id: string;
  kind: ItemKind;
  content: string;
  tags: string[];
  createdAt: string;
  completedAt?: string;
  source?: string;
}

export interface NextAction {
  title: string;
  why: string;
  priority: 'low' | 'medium' | 'high';
  estimateMinutes?: number;
  relatedItemIds?: string[];
}

export interface PlanResponse {
  generatedAt: string;
  horizon: 'today' | 'week';
  nextActions: NextAction[];
  reasoning?: string;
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

export interface DailyBlock {
  time: string;
  title: string;
  notes?: string;
}

export interface DailyResponse {
  date: string;
  summary: string;
  schedule: DailyBlock[];
  topPriorities: string[];
  generatedAt: string;
}
