'use client';

import { useEffect, useMemo } from 'react';
import { useGrowth } from './GrowthProvider';

const COLORS = ['#e8b84b', '#7fbb6e', '#f19aa6', '#87c4ea', '#c9a06a', '#f3d987'];

export function Celebration() {
  const { celebration, closeCelebration } = useGrowth();

  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(closeCelebration, 4800);
    return () => window.clearTimeout(timer);
  }, [celebration, closeCelebration]);

  const bits = useMemo(() => {
    if (!celebration) return [];
    return Array.from({ length: 46 }, (_, index) => ({
      id: index,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 1.7 + Math.random() * 1.5,
      width: 5 + Math.random() * 5,
      height: 9 + Math.random() * 9,
      color: COLORS[index % COLORS.length],
    }));
  }, [celebration]);

  if (!celebration) return null;

  return (
    <div
      className="celebrate"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCelebration();
      }}
    >
      <div className="confetti" aria-hidden="true">
        {bits.map((bit) => (
          <span
            key={bit.id}
            style={{
              left: `${bit.left}%`,
              width: bit.width,
              height: bit.height,
              background: bit.color,
              animationDelay: `${bit.delay}s`,
              animationDuration: `${bit.duration}s`,
            }}
          />
        ))}
      </div>
      <div className="celebrate-card">
        <div className="celebrate-ring">{celebration.stageName}</div>
        <p className="celebrate-kicker">GROWTH STAGE</p>
        <h2>
          长成<span>{celebration.stageName}</span>了
        </h2>
        <p>
          自动解锁称号 <b>{celebration.stageTitle}</b>
          <br />
          不需要领取，已经记在你的称号墙上
        </p>
        <button type="button" onClick={closeCelebration}>
          继续生长
        </button>
      </div>
    </div>
  );
}
