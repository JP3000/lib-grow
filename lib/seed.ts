import { cloneConfig } from './config';
import { computeFacts, evalRule, getStageIndex } from './rules';
import type { ActionType, BehaviorEvent, DemoDB, LedgerEntry, Snapshot } from './types';

export const BOOKS: { title: string; category: string }[] = [
  { title: '小径分岔的花园', category: '文学' },
  { title: '置身事内', category: '社科' },
  { title: '万历十五年', category: '历史' },
  { title: '苏菲的世界', category: '哲学' },
  { title: '时间简史', category: '科学' },
  { title: '艺术的故事', category: '艺术' },
  { title: '百年孤独', category: '文学' },
  { title: '人类简史', category: '历史' },
  { title: '局外人', category: '文学' },
  { title: '枪炮、病菌与钢铁', category: '社科' },
  { title: '哥德尔、艾舍尔、巴赫', category: '科学' },
  { title: '局部：陌生的经验', category: '艺术' },
];

const ACTIVITIES = ['秋日读书会', '古籍修复体验'];

interface PlanDay {
  daysAgo: number;
  enter: number;
  borrow: number;
  seat: number;
  event: number;
}

// 合计：进馆 23 次、借阅 12 本、自习签到 5 次、活动 2 次
// 浇水值 = 23×1 + 12×5 + 5×3 + 2×10 = 118
const PLAN: PlanDay[] = [
  { daysAgo: 0, enter: 1, borrow: 1, seat: 0, event: 0 },
  { daysAgo: 1, enter: 4, borrow: 2, seat: 2, event: 1 },
  { daysAgo: 2, enter: 5, borrow: 3, seat: 1, event: 0 },
  { daysAgo: 3, enter: 4, borrow: 2, seat: 1, event: 1 },
  { daysAgo: 4, enter: 5, borrow: 1, seat: 1, event: 0 },
  { daysAgo: 5, enter: 4, borrow: 0, seat: 0, event: 0 },
  { daysAgo: 6, enter: 0, borrow: 3, seat: 0, event: 0 },
];

const TIME_POOLS: Record<ActionType, string[]> = {
  event: ['19:20', '15:10'],
  seat: ['16:22', '14:03', '18:05'],
  borrow: ['10:45', '09:12', '16:40', '13:20'],
  enter: ['08:47', '11:30', '13:05', '17:15', '20:10'],
};

const ORDER: ActionType[] = ['event', 'seat', 'borrow', 'enter'];

function at(now: Date, daysAgo: number, hour: number, minute: number): Date {
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function buildSeed(now = new Date()): DemoDB {
  const config = cloneConfig();
  const events: BehaviorEvent[] = [];
  const ledger: LedgerEntry[] = [];
  let seq = 0;
  let bookIndex = 0;
  let activityIndex = 0;

  for (const day of PLAN) {
    for (const type of ORDER) {
      const count = day[type];
      for (let i = 0; i < count; i += 1) {
        const [hour, minute] = TIME_POOLS[type][i % TIME_POOLS[type].length].split(':').map(Number);
        const occurredAt = at(now, day.daysAgo, hour, minute);
        const action = config.actions[type];

        const book = type === 'borrow' ? BOOKS[bookIndex % BOOKS.length] : null;
        if (book) bookIndex += 1;

        const activity = type === 'event' ? ACTIVITIES[activityIndex % ACTIVITIES.length] : null;
        if (activity) activityIndex += 1;

        const label =
          book ? `借阅《${book.title}》`
            : activity ? `参加「${activity}」`
              : action.recordLabel;

        seq += 1;
        const id = `evt_seed_${seq}`;
        events.push({
          id,
          dedupKey: `seed:${seq}`,
          userId: 'demo',
          type,
          label,
          icon: action.icon,
          quantity: 1,
          water: action.water,
          category: book?.category,
          occurredAt: occurredAt.toISOString(),
          source: 'seed',
        });
        ledger.push({
          id: `led_seed_${seq}`,
          eventId: id,
          userId: 'demo',
          delta: action.water,
          note: label,
          createdAt: occurredAt.toISOString(),
        });
      }
    }
  }

  const totalWater = ledger.reduce((sum, entry) => sum + entry.delta, 0);
  const facts = computeFacts(events);
  const achievements = config.achievements
    .filter((achievement) => evalRule(achievement.rule, facts))
    .map((achievement) => achievement.code);
  const stageIndex = getStageIndex(config.stages, totalWater);

  const snapshot: Snapshot = {
    userId: 'demo',
    totalWater,
    stageKey: config.stages[stageIndex].key,
    achievements,
    firstEventAt: events[0]?.occurredAt ?? now.toISOString(),
    updatedAt: now.toISOString(),
  };

  return {
    config,
    events,
    ledger,
    snapshots: { demo: snapshot },
  };
}
