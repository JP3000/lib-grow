import fs from 'node:fs';
import path from 'node:path';
import { buildSeed } from './seed';
import type { DemoDB } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

let queue: Promise<unknown> = Promise.resolve();

function readFromDisk(): DemoDB | null {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const db = JSON.parse(raw) as DemoDB;
    if (!db || !db.config || !Array.isArray(db.events) || !Array.isArray(db.ledger)) return null;
    return db;
  } catch {
    return null;
  }
}

function writeToDisk(db: DemoDB): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2));
  fs.renameSync(tempPath, DB_PATH);
}

/**
 * 读取数据库；首次访问时自动写入种子数据。
 */
export function readDB(): DemoDB {
  const existing = readFromDisk();
  if (existing) return existing;
  const db = buildSeed(new Date());
  writeToDisk(db);
  return db;
}

/**
 * 所有写操作串行执行，避免并发请求互相覆盖。
 */
export function withDB<T>(fn: (db: DemoDB) => T | Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const db = readDB();
    const result = await fn(db);
    writeToDisk(db);
    return result;
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}

export function resetDB(): DemoDB {
  const db = buildSeed(new Date());
  writeToDisk(db);
  return db;
}
