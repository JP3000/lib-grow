'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  applyAction,
  applyBoost,
  freshStart as freshStartLocal,
  getProfile,
  jumpToStage,
  resetDemo,
} from '@/lib/client-api';
import type { ActionType, ActionResult, Profile } from '@/lib/types';

export interface FxSignal {
  id: number;
  gain: number;
}

export interface CelebrationData {
  id: number;
  stageName: string;
  stageTitle: string;
}

interface GrowthContextValue {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  demoOpen: boolean;
  setDemoOpen: (open: boolean) => void;
  auto: boolean;
  setAuto: (on: boolean) => void;
  fx: FxSignal | null;
  celebration: CelebrationData | null;
  closeCelebration: () => void;
  toast: string | null;
  clearToast: () => void;
  act: (type: ActionType) => Promise<void>;
  playDay: () => Promise<void>;
  startFresh: (then?: ActionType) => Promise<void>;
  boost: (amount: number) => Promise<void>;
  jump: (index: number) => Promise<void>;
  reset: () => Promise<void>;
  refresh: () => Promise<void>;
}

const GrowthContext = createContext<GrowthContextValue | null>(null);

export function useGrowth(): GrowthContextValue {
  const context = useContext(GrowthContext);
  if (!context) throw new Error('useGrowth must be used within GrowthProvider');
  return context;
}

export function GrowthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [auto, setAuto] = useState(false);
  const autoIndex = useRef(0);
  const [fx, setFx] = useState<FxSignal | null>(null);
  const [celebration, setCelebration] = useState<CelebrationData | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setProfile(getProfile());
      setError(null);
    } catch {
      setError('本地数据读取失败，请检查浏览器是否允许使用本地存储');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleResult = useCallback(
    (result: ActionResult) => {
      setProfile(result.profile);

      if (result.capped) {
        notify('今天这一类行为已经封顶，明天继续');
        return;
      }

      if (result.gained > 0) {
        setFx({ id: Date.now() + Math.random(), gain: result.gained });
      }

      if (result.unlocked.length > 0 && !result.stageUp) {
        const names = result.unlocked.map((title) => `「${title.name}」`).join('、');
        notify(`自动解锁称号 ${names}`);
      }

      if (result.stageUp) {
        if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
        const data: CelebrationData = {
          id: Date.now() + Math.random(),
          stageName: result.stageUp.name,
          stageTitle: result.stageUp.title,
        };
        celebrationTimer.current = setTimeout(() => setCelebration(data), 520);
      }
    },
    [notify],
  );

  const act = useCallback(
    async (type: ActionType) => {
      try {
        handleResult(applyAction(type));
      } catch {
        notify('操作失败，请刷新页面后重试');
      }
    },
    [handleResult, notify],
  );

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // 演示剧本：连续做几件图书馆行为，中间留出动画时间。
  const playDay = useCallback(async () => {
    const script: ActionType[] = ['enter', 'seat', 'borrow', 'event'];
    for (const type of script) {
      try {
        const result = applyAction(type);
        handleResult(result);
        if (result.capped) break;
        await sleep(720);
      } catch {
        notify('操作失败，请刷新页面后重试');
        break;
      }
    }
  }, [handleResult, notify]);

  // 演示剧本：清空到 0 滴的新用户，再立刻完成一次行为。
  const startFresh = useCallback(
    async (then?: ActionType) => {
      setAuto(false);
      try {
        const data = freshStartLocal();
        setProfile(data.profile);
        setCelebration(null);
        notify('已回到新用户，从 0 滴开始');
        if (then) {
          await sleep(650);
          await act(then);
        }
      } catch {
        notify('操作失败，请刷新页面后重试');
      }
    },
    [act, notify],
  );

  const boost = useCallback(
    async (amount: number) => {
      try {
        handleResult(applyBoost(amount));
      } catch {
        notify('操作失败，请刷新页面后重试');
      }
    },
    [handleResult, notify],
  );

  const jump = useCallback(
    async (index: number) => {
      try {
        handleResult(jumpToStage(index));
      } catch {
        notify('操作失败，请刷新页面后重试');
      }
    },
    [handleResult, notify],
  );

  // 自动演示：每 1.2 秒自动完成一次行为；该类行为封顶后改为 +5 加速。
  // 触发升级时自动暂停，方便讲解庆祝层。
  useEffect(() => {
    if (!auto) return;
    const types: ActionType[] = ['enter', 'borrow', 'seat', 'event'];
    let cancelled = false;
    let running = false;

    const tick = async () => {
      if (running || cancelled) return;
      running = true;
      try {
        const type = types[autoIndex.current % types.length];
        autoIndex.current += 1;
        const result = applyAction(type);
        if (cancelled) return;

        let final = result;
        if (result.capped) {
          final = applyBoost(5);
          if (cancelled) return;
        }

        handleResult(final);
        if (final.stageUp) setAuto(false);
      } catch {
        // 单次失败忽略，下一拍继续
      } finally {
        running = false;
      }
    };

    void tick();
    const timer = setInterval(tick, 1200);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [auto, handleResult]);

  const reset = useCallback(async () => {
    setAuto(false);
    try {
      setProfile(resetDemo());
      setCelebration(null);
      setDemoOpen(false);
      notify('演示数据已重置');
    } catch {
      notify('重置失败，请刷新页面后重试');
    }
  }, [notify]);

  const closeCelebration = useCallback(() => {
    setCelebration(null);
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  return (
    <GrowthContext.Provider
      value={{
        profile,
        loading,
        error,
        demoOpen,
        setDemoOpen,
        auto,
        setAuto,
        fx,
        celebration,
        closeCelebration,
        toast,
        clearToast,
        act,
        playDay,
        startFresh,
        boost,
        jump,
        reset,
        refresh,
      }}
    >
      {children}
    </GrowthContext.Provider>
  );
}
