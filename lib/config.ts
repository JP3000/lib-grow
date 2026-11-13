import type { GrowthConfig, RuleNode } from './types';

export const DEFAULT_CONFIG: GrowthConfig = {
  stages: [
    { key: 'seed', name: '种子', title: '种子读者', threshold: 0, icon: '🌰', art: 'seed' },
    { key: 'sprout', name: '发芽', title: '萌芽书友', threshold: 50, icon: '🌱', art: 'sprout' },
    { key: 'seedling', name: '小苗', title: '新绿读者', threshold: 150, icon: '🌿', art: 'seedling' },
    { key: 'sapling', name: '小树', title: '小树学人', threshold: 350, icon: '🌳', art: 'sapling' },
    { key: 'bloom', name: '开花', title: '花开书客', threshold: 600, icon: '🌸', art: 'bloom' },
    { key: 'mature', name: '大树', title: '大树学者', threshold: 1000, icon: '🌲', art: 'mature' },
  ],
  actions: {
    enter: { label: '进馆', recordLabel: '进馆', water: 1, icon: '🏛️', dailyCap: 10 },
    borrow: { label: '借阅', recordLabel: '借阅了一本书', water: 5, icon: '📚', dailyCap: 15 },
    seat: { label: '自习签到', recordLabel: '预约自习室并签到', water: 3, icon: '🪑', dailyCap: 8 },
    event: { label: '参加活动', recordLabel: '参加了一场图书馆活动', water: 10, icon: '🎪', dailyCap: 5 },
  },
  achievements: [
    {
      code: 'first-book',
      name: '第一本书',
      icon: '📖',
      hint: '从一次借阅开始',
      rule: { all: [{ fact: 'borrowCount', op: '>=', value: 1 }] },
    },
    {
      code: 'seat-friend',
      name: '常驻自习室',
      icon: '🪑',
      hint: '和某个座位有关',
      rule: { all: [{ fact: 'seatCount', op: '>=', value: 1 }] },
    },
    {
      code: 'event-goer',
      name: '活动常客',
      icon: '🎪',
      hint: '多来参加活动吧',
      rule: { all: [{ fact: 'eventCount', op: '>=', value: 1 }] },
    },
    {
      code: 'enter-100',
      name: '百次进馆',
      icon: '🏛️',
      hint: '坚持进馆就会遇见',
      rule: { all: [{ fact: 'enterCount', op: '>=', value: 100 }] },
    },
    {
      code: 'five-cats',
      name: '博览五类',
      icon: '🧭',
      hint: '和阅读的广度有关',
      rule: { all: [{ fact: 'borrowCategories', op: '>=', value: 5 }] },
    },
    {
      code: 'year-reader',
      name: '四季书虫',
      icon: '🍂',
      hint: '和长期的习惯有关',
      rule: { all: [{ fact: 'borrowMonths', op: '>=', value: 12 }] },
    },
  ],
};

const COMPARE_OPS = ['>=', '>', '<=', '<', '=='] as const;

export function cloneConfig(): GrowthConfig {
  return JSON.parse(JSON.stringify(DEFAULT_CONFIG)) as GrowthConfig;
}

function isValidRule(node: unknown): node is RuleNode {
  if (!node || typeof node !== 'object') return false;
  const n = node as Record<string, unknown>;
  if (Array.isArray(n.all)) return n.all.length > 0 && n.all.every(isValidRule);
  if (Array.isArray(n.any)) return n.any.length > 0 && n.any.every(isValidRule);
  return (
    typeof n.fact === 'string' &&
    typeof n.value === 'number' &&
    COMPARE_OPS.includes(n.op as (typeof COMPARE_OPS)[number])
  );
}

export function validateConfig(input: unknown): GrowthConfig {
  const cfg = input as GrowthConfig;
  if (!cfg || typeof cfg !== 'object') throw new Error('配置必须是一个 JSON 对象');
  if (!Array.isArray(cfg.stages) || cfg.stages.length < 2) throw new Error('至少需要 2 个生长阶段');

  const keys = new Set<string>();
  let lastThreshold = -Infinity;
  cfg.stages.forEach((s, i) => {
    if (!s || typeof s.key !== 'string' || !s.key.trim()) throw new Error(`第 ${i + 1} 个阶段缺少 key`);
    if (keys.has(s.key)) throw new Error(`阶段 key 重复：${s.key}`);
    keys.add(s.key);
    if (typeof s.name !== 'string' || typeof s.title !== 'string') throw new Error(`阶段「${s.key}」缺少名称或称号`);
    if (typeof s.threshold !== 'number' || Number.isNaN(s.threshold)) throw new Error(`阶段「${s.name}」的阈值必须是数字`);
    if (s.threshold < lastThreshold) throw new Error('阶段阈值必须按从低到高排列');
    lastThreshold = s.threshold;
    if (i === 0 && s.threshold !== 0) throw new Error('第一个阶段的阈值必须为 0');
  });

  if (!cfg.actions || typeof cfg.actions !== 'object') throw new Error('缺少行为配置');
  (['enter', 'borrow', 'seat', 'event'] as const).forEach((type) => {
    const a = cfg.actions[type];
    if (!a || typeof a.water !== 'number' || a.water < 0) throw new Error(`行为「${type}」的浇水值无效`);
    if (typeof a.dailyCap !== 'number' || a.dailyCap < 1) throw new Error(`行为「${type}」的每日上限必须大于 0`);
    if (typeof a.label !== 'string' || typeof a.icon !== 'string' || typeof a.recordLabel !== 'string') {
      throw new Error(`行为「${type}」缺少展示字段`);
    }
  });

  if (!Array.isArray(cfg.achievements)) throw new Error('称号配置必须是数组');
  const codes = new Set<string>();
  cfg.achievements.forEach((a, i) => {
    if (!a || typeof a.code !== 'string' || !a.code.trim()) throw new Error(`第 ${i + 1} 个称号缺少 code`);
    if (codes.has(a.code)) throw new Error(`称号 code 重复：${a.code}`);
    codes.add(a.code);
    if (typeof a.name !== 'string' || typeof a.icon !== 'string' || typeof a.hint !== 'string') {
      throw new Error(`称号「${a.code}」缺少展示字段`);
    }
    if (!isValidRule(a.rule)) throw new Error(`称号「${a.code}」的解锁规则无效`);
  });

  return cfg;
}
