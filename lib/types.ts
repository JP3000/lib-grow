export type ActionType = 'enter' | 'borrow' | 'seat' | 'event';

export interface StageConfig {
  key: string;
  name: string;
  title: string;
  threshold: number;
  icon: string;
  art: string;
}

export interface ActionConfig {
  label: string;
  recordLabel: string;
  water: number;
  icon: string;
  dailyCap: number;
}

export type CompareOp = '>=' | '>' | '<=' | '<' | '==';

export type RuleNode =
  | { all: RuleNode[] }
  | { any: RuleNode[] }
  | { fact: string; op: CompareOp; value: number };

export interface AchievementDef {
  code: string;
  name: string;
  icon: string;
  hint: string;
  rule: RuleNode;
}

export interface GrowthConfig {
  stages: StageConfig[];
  actions: Record<ActionType, ActionConfig>;
  achievements: AchievementDef[];
}

export interface BehaviorEvent {
  id: string;
  dedupKey: string;
  userId: string;
  type: ActionType;
  label: string;
  icon: string;
  quantity: number;
  water: number;
  category?: string;
  occurredAt: string;
  source: 'seed' | 'demo' | 'sync';
}

export interface LedgerEntry {
  id: string;
  eventId: string | null;
  userId: string;
  delta: number;
  note: string;
  createdAt: string;
}

export interface Snapshot {
  userId: string;
  totalWater: number;
  stageKey: string;
  achievements: string[];
  firstEventAt: string | null;
  updatedAt: string;
}

export interface DemoDB {
  config: GrowthConfig;
  events: BehaviorEvent[];
  ledger: LedgerEntry[];
  snapshots: Record<string, Snapshot>;
}

export interface TitleItem {
  code: string;
  name: string;
  icon: string;
  kind: 'stage' | 'special';
  unlocked: boolean;
  hint: string;
}

export interface RecordItem {
  id: string;
  date: string;
  time: string;
  label: string;
  water: number;
  icon: string;
}

export interface ActionItem {
  type: ActionType;
  label: string;
  icon: string;
  water: number;
  dailyCap: number;
  usedToday: number;
}

export interface Profile {
  user: { id: string };
  totalWater: number;
  todayWater: number;
  stage: {
    key: string;
    name: string;
    title: string;
    icon: string;
    art: string;
    threshold: number;
  };
  stageIndex: number;
  stageCount: number;
  next: { name: string; remaining: number } | null;
  progress: number;
  stages: { name: string; icon: string; reached: boolean; current: boolean }[];
  titles: TitleItem[];
  records: RecordItem[];
  actions: ActionItem[];
  syncedAt: string;
}

export interface ActionResult {
  profile: Profile;
  gained: number;
  capped: boolean;
  stageUp: { index: number; name: string; title: string } | null;
  unlocked: TitleItem[];
}
