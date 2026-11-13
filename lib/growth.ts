import { validateConfig } from './config';
import { cnDate, cnTime, dateKey } from './format';
import { clamp, computeFacts, evalRule, getStageIndex } from './rules';
import { BOOKS } from './seed';
import { readDB, resetDB, withDB } from './store';
import type {
  ActionType,
  ActionResult,
  BehaviorEvent,
  DemoDB,
  Profile,
  RecordItem,
  Snapshot,
  TitleItem,
} from './types';

export const USER_ID = 'demo';

function ensureSnapshot(db: DemoDB): Snapshot {
  const existing = db.snapshots[USER_ID];
  if (existing) return existing;
  const snapshot: Snapshot = {
    userId: USER_ID,
    totalWater: 0,
    stageKey: db.config.stages[0]?.key ?? 'seed',
    achievements: [],
    firstEventAt: null,
    updatedAt: new Date().toISOString(),
  };
  db.snapshots[USER_ID] = snapshot;
  return snapshot;
}

/** 阶段只升不降：取「累计值算出的阶段」与「已记录阶段」中更靠后的一个。 */
function resolveStageIndex(db: DemoDB, snapshot: Snapshot): number {
  const computed = getStageIndex(db.config.stages, snapshot.totalWater);
  const locked = db.config.stages.findIndex((stage) => stage.key === snapshot.stageKey);
  return Math.max(computed, locked);
}

function unlockAchievements(db: DemoDB, snapshot: Snapshot): TitleItem[] {
  const facts = computeFacts(db.events.filter((event) => event.userId === USER_ID));
  const unlocked: TitleItem[] = [];

  for (const achievement of db.config.achievements) {
    if (snapshot.achievements.includes(achievement.code)) continue;
    if (!evalRule(achievement.rule, facts)) continue;
    snapshot.achievements.push(achievement.code);
    unlocked.push({
      code: achievement.code,
      name: achievement.name,
      icon: achievement.icon,
      kind: 'special',
      unlocked: true,
      hint: achievement.hint,
    });
  }

  return unlocked;
}

function stageUpPayload(db: DemoDB, before: number, after: number): ActionResult['stageUp'] {
  if (after <= before) return null;
  const stage = db.config.stages[after];
  return { index: after, name: stage.name, title: stage.title };
}

export function buildProfile(db: DemoDB): Profile {
  const config = db.config;
  const snapshot = ensureSnapshot(db);
  const stageIndex = resolveStageIndex(db, snapshot);
  const stage = config.stages[stageIndex];
  const nextStage = config.stages[stageIndex + 1] ?? null;
  const totalWater = snapshot.totalWater;

  const progress = nextStage
    ? clamp(
        (totalWater - stage.threshold) / Math.max(1, nextStage.threshold - stage.threshold),
        0,
        1,
      ) * 100
    : 100;

  const todayKey = dateKey(new Date());
  const todayEvents = db.events.filter(
    (event) => event.userId === USER_ID && dateKey(new Date(event.occurredAt)) === todayKey,
  );
  const todayWater = todayEvents.reduce((sum, event) => sum + event.water, 0);

  const stageTitles: TitleItem[] = config.stages.map((item, index) => ({
    code: `stage:${item.key}`,
    name: item.title,
    icon: item.icon,
    kind: 'stage',
    unlocked: index <= stageIndex,
    hint: '继续生长就会解锁',
  }));

  // 未解锁的称号不下发名称与图标，也不下发阈值，只保留模糊提示。
  const specialTitles: TitleItem[] = config.achievements.map((achievement) => {
    const unlocked = snapshot.achievements.includes(achievement.code);
    return {
      code: achievement.code,
      name: unlocked ? achievement.name : '',
      icon: unlocked ? achievement.icon : '',
      kind: 'special',
      unlocked,
      hint: achievement.hint,
    };
  });

  const records: RecordItem[] = [...db.events]
    .filter((event) => event.userId === USER_ID)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, 30)
    .map((event) => {
      const date = new Date(event.occurredAt);
      return {
        id: event.id,
        date: cnDate(date),
        time: cnTime(date),
        label: event.label,
        water: event.water,
        icon: event.icon,
      };
    });

  const actions = (Object.keys(config.actions) as ActionType[]).map((type) => {
    const action = config.actions[type];
    const usedToday = todayEvents.filter((event) => event.type === type).length;
    return {
      type,
      label: action.label,
      icon: action.icon,
      water: action.water,
      dailyCap: action.dailyCap,
      usedToday,
    };
  });

  return {
    user: { id: USER_ID },
    totalWater,
    todayWater,
    stage: {
      key: stage.key,
      name: stage.name,
      title: stage.title,
      icon: stage.icon,
      art: stage.art,
      threshold: stage.threshold,
    },
    stageIndex,
    stageCount: config.stages.length,
    next: nextStage
      ? { name: nextStage.name, remaining: Math.max(0, nextStage.threshold - totalWater) }
      : null,
    progress,
    stages: config.stages.map((item, index) => ({
      name: item.name,
      icon: item.icon,
      reached: index <= stageIndex,
      current: index === stageIndex,
    })),
    titles: [...stageTitles, ...specialTitles],
    records,
    actions,
    syncedAt: snapshot.updatedAt,
  };
}

export function getProfile(): Profile {
  return buildProfile(readDB());
}

function demoBorrowEvent(now: Date): BehaviorEvent {
  const book = BOOKS[Math.floor(Math.random() * BOOKS.length)];
  return {
    id: `evt_${crypto.randomUUID()}`,
    dedupKey: `demo:${crypto.randomUUID()}`,
    userId: USER_ID,
    type: 'borrow',
    label: `借阅《${book.title}》`,
    icon: '📚',
    quantity: 1,
    water: 0,
    category: book.category,
    occurredAt: now.toISOString(),
    source: 'demo',
  };
}

export async function applyAction(type: ActionType): Promise<ActionResult> {
  return withDB((db) => {
    const action = db.config.actions[type];
    if (!action) throw new Error('未知的行为类型');

    const snapshot = ensureSnapshot(db);
    const before = resolveStageIndex(db, snapshot);
    const todayKey = dateKey(new Date());
    const usedToday = db.events.filter(
      (event) =>
        event.userId === USER_ID &&
        event.type === type &&
        dateKey(new Date(event.occurredAt)) === todayKey,
    ).length;

    if (usedToday >= action.dailyCap) {
      return {
        profile: buildProfile(db),
        gained: 0,
        capped: true,
        stageUp: null,
        unlocked: [],
      };
    }

    const now = new Date();
    const event =
      type === 'borrow'
        ? { ...demoBorrowEvent(now), water: action.water }
        : {
            id: `evt_${crypto.randomUUID()}`,
            dedupKey: `demo:${crypto.randomUUID()}`,
            userId: USER_ID,
            type,
            label: action.recordLabel,
            icon: action.icon,
            quantity: 1,
            water: action.water,
            occurredAt: now.toISOString(),
            source: 'demo' as const,
          };

    db.events.push(event);
    db.ledger.push({
      id: `led_${crypto.randomUUID()}`,
      eventId: event.id,
      userId: USER_ID,
      delta: action.water,
      note: event.label,
      createdAt: now.toISOString(),
    });

    snapshot.totalWater += action.water;
    if (!snapshot.firstEventAt) snapshot.firstEventAt = now.toISOString();
    snapshot.updatedAt = now.toISOString();

    const unlocked = unlockAchievements(db, snapshot);
    const after = resolveStageIndex(db, snapshot);
    snapshot.stageKey = db.config.stages[after].key;

    return {
      profile: buildProfile(db),
      gained: action.water,
      capped: false,
      stageUp: stageUpPayload(db, before, after),
      unlocked,
    };
  });
}

export async function applyBoost(amount: number): Promise<ActionResult> {
  const safeAmount = clamp(Math.round(amount), 1, 500);

  return withDB((db) => {
    const snapshot = ensureSnapshot(db);
    const before = resolveStageIndex(db, snapshot);
    const now = new Date();

    db.ledger.push({
      id: `led_boost_${crypto.randomUUID()}`,
      eventId: null,
      userId: USER_ID,
      delta: safeAmount,
      note: '演示加速',
      createdAt: now.toISOString(),
    });

    snapshot.totalWater += safeAmount;
    snapshot.updatedAt = now.toISOString();

    const unlocked = unlockAchievements(db, snapshot);
    const after = resolveStageIndex(db, snapshot);
    snapshot.stageKey = db.config.stages[after].key;

    return {
      profile: buildProfile(db),
      gained: safeAmount,
      capped: false,
      stageUp: stageUpPayload(db, before, after),
      unlocked,
    };
  });
}

/** 演示专用：清空当前用户的行为、流水和快照，回到 0 滴的新用户状态（保留配置）。 */
export async function freshStart(): Promise<ActionResult> {
  return withDB((db) => {
    db.events = db.events.filter((event) => event.userId !== USER_ID);
    db.ledger = db.ledger.filter((entry) => entry.userId !== USER_ID);
    delete db.snapshots[USER_ID];

    ensureSnapshot(db);

    return {
      profile: buildProfile(db),
      gained: 0,
      capped: false,
      stageUp: null,
      unlocked: [],
    };
  });
}

export async function jumpToStage(stageIndex: number): Promise<ActionResult> {
  return withDB((db) => {
    const target = db.config.stages[stageIndex];
    if (!target) throw new Error('阶段不存在');

    const snapshot = ensureSnapshot(db);
    const before = resolveStageIndex(db, snapshot);

    if (snapshot.totalWater >= target.threshold) {
      return {
        profile: buildProfile(db),
        gained: 0,
        capped: false,
        stageUp: null,
        unlocked: [],
      };
    }

    const delta = target.threshold - snapshot.totalWater;
    const now = new Date();
    db.ledger.push({
      id: `led_jump_${crypto.randomUUID()}`,
      eventId: null,
      userId: USER_ID,
      delta,
      note: `演示跳至「${target.name}」`,
      createdAt: now.toISOString(),
    });

    snapshot.totalWater = target.threshold;
    snapshot.updatedAt = now.toISOString();

    const unlocked = unlockAchievements(db, snapshot);
    const after = resolveStageIndex(db, snapshot);
    snapshot.stageKey = db.config.stages[after].key;

    return {
      profile: buildProfile(db),
      gained: delta,
      capped: false,
      stageUp: stageUpPayload(db, before, after),
      unlocked,
    };
  });
}

export async function rebuildFromLedger(): Promise<{ profile: Profile; total: number; unlocked: TitleItem[] }> {
  return withDB((db) => {
    const snapshot = ensureSnapshot(db);
    const total = db.ledger
      .filter((entry) => entry.userId === USER_ID)
      .reduce((sum, entry) => sum + entry.delta, 0);

    snapshot.totalWater = total;
    snapshot.updatedAt = new Date().toISOString();

    const unlocked = unlockAchievements(db, snapshot);
    const index = resolveStageIndex(db, snapshot);
    snapshot.stageKey = db.config.stages[index].key;

    return { profile: buildProfile(db), total, unlocked };
  });
}

export function resetDemo(): Profile {
  return buildProfile(resetDB());
}

export function getConfig() {
  return readDB().config;
}

export async function updateConfig(input: unknown): Promise<Profile> {
  const config = validateConfig(input);

  return withDB((db) => {
    const snapshot = ensureSnapshot(db);
    db.config = config;

    if (!config.stages.some((stage) => stage.key === snapshot.stageKey)) {
      snapshot.stageKey = config.stages[0].key;
    }

    const computed = getStageIndex(config.stages, snapshot.totalWater);
    const kept = config.stages.findIndex((stage) => stage.key === snapshot.stageKey);
    if (computed > kept) snapshot.stageKey = config.stages[computed].key;

    snapshot.updatedAt = new Date().toISOString();
    return buildProfile(db);
  });
}
