import { buildSeed } from './seed';
import type { DemoDB } from './types';

/**
 * 浏览器本地存储：整个 Demo 的数据都存在 localStorage 的一个键里。
 * 同一个浏览器 = 一份独立演示数据，刷新不丢，换人/换浏览器互不影响。
 */
const DB_KEY = 'lib-grow:db:v1';

let memoryDB: DemoDB | null = null;

function isDemoDB(value: unknown): value is DemoDB {
  if (!value || typeof value !== 'object') return false;
  const db = value as Partial<DemoDB>;
  return (
    Boolean(db.config) &&
    Array.isArray(db.events) &&
    Array.isArray(db.ledger) &&
    Boolean(db.snapshots) &&
    typeof db.snapshots === 'object'
  );
}

export function writeDB(db: DemoDB): void {
  memoryDB = db;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // 隐私模式 / 配额满时退回内存，至少保证当前页面能继续演示。
  }
}

export function readDB(): DemoDB {
  if (typeof window === 'undefined') return buildSeed(new Date());

  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (isDemoDB(parsed)) {
        memoryDB = parsed;
        return parsed;
      }
    }
  } catch {
    // JSON 损坏或存储被禁用，下面重新播种。
  }

  if (memoryDB) return memoryDB;

  const seeded = buildSeed(new Date());
  writeDB(seeded);
  return seeded;
}

/** 读取 → 修改 → 写回。fn 抛错时不落盘，避免半截数据。 */
export function withDB<T>(fn: (db: DemoDB) => T): T {
  const db = readDB();
  const result = fn(db);
  writeDB(db);
  return result;
}

export function resetDB(): DemoDB {
  const db = buildSeed(new Date());
  writeDB(db);
  return db;
}

export { DB_KEY };
