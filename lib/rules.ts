import type { BehaviorEvent, RuleNode, StageConfig } from './types';

export type Facts = Record<string, number>;

export function computeFacts(events: BehaviorEvent[]): Facts {
  const facts: Facts = {
    enterCount: 0,
    borrowCount: 0,
    seatCount: 0,
    eventCount: 0,
    borrowCategories: 0,
    borrowMonths: 0,
    totalWater: 0,
  };

  const categories = new Set<string>();
  const months = new Set<string>();

  for (const e of events) {
    if (e.type === 'enter') facts.enterCount += 1;
    if (e.type === 'borrow') {
      facts.borrowCount += 1;
      if (e.category) categories.add(e.category);
      months.add(e.occurredAt.slice(0, 7));
    }
    if (e.type === 'seat') facts.seatCount += 1;
    if (e.type === 'event') facts.eventCount += 1;
    facts.totalWater += e.water;
  }

  facts.borrowCategories = categories.size;
  facts.borrowMonths = months.size;
  return facts;
}

export function evalRule(node: RuleNode, facts: Facts): boolean {
  if ('all' in node) return node.all.every((child) => evalRule(child, facts));
  if ('any' in node) return node.any.some((child) => evalRule(child, facts));

  const value = facts[node.fact] ?? 0;
  switch (node.op) {
    case '>=':
      return value >= node.value;
    case '>':
      return value > node.value;
    case '<=':
      return value <= node.value;
    case '<':
      return value < node.value;
    case '==':
      return value === node.value;
    default:
      return false;
  }
}

export function getStageIndex(stages: StageConfig[], totalWater: number): number {
  let index = 0;
  for (let i = 0; i < stages.length; i += 1) {
    if (totalWater >= stages[i].threshold) index = i;
  }
  return index;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
