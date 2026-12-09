import {
  applyAction as applyActionToDB,
  applyBoost as applyBoostToDB,
  buildProfile,
  freshStart as freshStartInDB,
  jumpToStage as jumpToStageInDB,
  rebuildFromLedger as rebuildFromLedgerInDB,
  updateConfig as updateConfigInDB,
} from './engine';
import { readDB, resetDB, withDB } from './client-store';
import type { ActionType, ActionResult, Profile, TitleItem } from './types';

/**
 * 纯前端 Demo 的数据入口。
 * 函数签名与原来的 /api/* 接口一一对应，只是把 fetch 换成了本地读写。
 */

export function getProfile(): Profile {
  return buildProfile(readDB());
}

export function applyAction(type: ActionType): ActionResult {
  return withDB((db) => applyActionToDB(db, type));
}

export function applyBoost(amount: number): ActionResult {
  return withDB((db) => applyBoostToDB(db, amount));
}

export function freshStart(): ActionResult {
  return withDB((db) => freshStartInDB(db));
}

export function jumpToStage(stageIndex: number): ActionResult {
  return withDB((db) => jumpToStageInDB(db, stageIndex));
}

export function rebuildFromLedger(): {
  profile: Profile;
  total: number;
  unlocked: TitleItem[];
} {
  return withDB((db) => rebuildFromLedgerInDB(db));
}

export function resetDemo(): Profile {
  return buildProfile(resetDB());
}

export function getConfig() {
  return readDB().config;
}

export function updateConfig(input: unknown): Profile {
  return withDB((db) => updateConfigInDB(db, input));
}
