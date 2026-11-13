'use client';

import { useEffect, useRef, useState } from 'react';
import type { Profile } from '@/lib/types';
import { useGrowth } from './GrowthProvider';
import { ErrorView, LoadingView } from './States';
import { TreeScene } from './TreeScene';

function useCountUp(value: number, duration = 700): number {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (from === value) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return display;
}

interface FxItem {
  key: string;
  kind: 'drop' | 'gain';
  left?: number;
  delay?: number;
  duration?: number;
  gain?: number;
}

function FxLayer() {
  const { fx } = useGrowth();
  const [items, setItems] = useState<FxItem[]>([]);

  useEffect(() => {
    if (!fx) return;
    const drops: FxItem[] = Array.from(
      { length: Math.min(14, Math.max(3, fx.gain)) },
      (_, index) => ({
        key: `drop-${fx.id}-${index}`,
        kind: 'drop',
        left: 22 + Math.random() * 56,
        delay: Math.random() * 0.25,
        duration: 0.85 + Math.random() * 0.4,
      }),
    );
    setItems([...drops, { key: `gain-${fx.id}`, kind: 'gain', gain: fx.gain }]);
    const timer = window.setTimeout(() => setItems([]), 1700);
    return () => window.clearTimeout(timer);
  }, [fx]);

  if (items.length === 0) return null;

  return (
    <div className="fx-layer" aria-hidden="true">
      {items.map((item) =>
        item.kind === 'drop' ? (
          <span
            key={item.key}
            className="droplet"
            style={{
              left: `${item.left}%`,
              animationDelay: `${item.delay}s`,
              animationDuration: `${item.duration}s`,
            }}
          />
        ) : (
          <span key={item.key} className="gain-float">
            +{item.gain} 滴
          </span>
        ),
      )}
    </div>
  );
}

function HomeContent({ profile }: { profile: Profile }) {
  const total = useCountUp(profile.totalWater);
  const { fx } = useGrowth();
  const [watering, setWatering] = useState(false);
  const lastFx = useRef<number | null>(fx?.id ?? null);

  useEffect(() => {
    if (!fx || fx.id === lastFx.current) return;
    lastFx.current = fx.id;
    setWatering(true);
    const timer = window.setTimeout(() => setWatering(false), 900);
    return () => window.clearTimeout(timer);
  }, [fx]);

  return (
    <div className="page home">
      <div className="home-body">
        <header className="page-head">
          <div>
            <span className="eyebrow">MY READING GARDEN</span>
            <h1>我的成长</h1>
            <p>每次使用图书馆，都会自动变成一滴水。</p>
          </div>
        </header>

        <div className="home-hero">
          <div className="hero-copy">
            <span className="stat-label">累计浇水</span>
            <div className="hero-number">
              <b>{total}</b>
              <span>滴</span>
            </div>
            <div className="hero-row">
              <div className="today-chip">
                今日 <b>{profile.todayWater}</b> 滴
              </div>
              <span className="hero-next">
                {profile.next
                  ? `距「${profile.next.name}」还有 ${profile.next.remaining} 滴`
                  : '已长成大树，继续积累会留下新的称号'}
              </span>
            </div>

            <div className="progress">
              <div className="progress-bar" style={{ width: `${profile.progress}%` }} />
            </div>

            <div className="hero-stage">
              <div className="timeline">
                {profile.stages.map((stage, index) => (
                  <div
                    key={stage.name}
                    className={`tl-item ${index < profile.stageIndex ? 'done' : ''} ${
                      index === profile.stageIndex ? 'now' : ''
                    }`}
                  >
                    <span className="tl-dot" />
                    <span className="tl-label">{stage.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`hero-garden ${watering ? 'watering' : ''}`}>
            <TreeScene stageIndex={profile.stageIndex} />
            <FxLayer />
            {watering && fx ? (
              <span key={fx.id} className="garden-ripple" aria-hidden="true" />
            ) : null}
            <div className="stage-pill">
              <span>{profile.stage.name}</span>
              <span className="dot">·</span>
              <span>{profile.stage.title}</span>
            </div>
            <div className="garden-foot">阅读花园</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeView() {
  const { profile, loading, error, refresh } = useGrowth();

  if (loading) return <LoadingView />;
  if (error || !profile) return <ErrorView message={error} onRetry={refresh} />;
  return <HomeContent profile={profile} />;
}
