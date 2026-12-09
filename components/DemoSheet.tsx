'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useGrowth } from './GrowthProvider';

export function DemoSheet() {
  const {
    profile,
    demoOpen,
    setDemoOpen,
    auto,
    setAuto,
    act,
    playDay,
    startFresh,
    boost,
    jump,
    reset,
  } = useGrowth();

  // 宽屏停靠时让主内容整体让位，而不是盖在树上。
  useEffect(() => {
    document.body.classList.toggle('demo-dock-open', demoOpen);
    return () => document.body.classList.remove('demo-dock-open');
  }, [demoOpen]);

  useEffect(() => {
    if (!demoOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDemoOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demoOpen, setDemoOpen]);

  return (
    <>
      <div
        className={`demo-backdrop ${demoOpen ? 'show' : ''}`}
        onClick={() => setDemoOpen(false)}
        aria-hidden="true"
      />
      <aside className={`demo-sheet ${demoOpen ? 'open' : ''}`} aria-hidden={!demoOpen}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <h3>演示控制台</h3>
          <span className="sheet-tag">仅演示</span>
          <button
            type="button"
            className="sheet-close"
            onClick={() => setDemoOpen(false)}
            aria-label="关闭"
          >
            ×
          </button>
        </div>
        <p className="sheet-desc">行为发生，浇水自动完成——不需要任何领取。</p>

        <button
          type="button"
          className={`demo-auto ${auto ? 'on' : ''}`}
          onClick={() => setAuto(!auto)}
        >
          <b>{auto ? '■ 停止自动演示' : '▶ 自动演示'}</b>
          <span>
            {auto ? '正在自动浇水，升级时会暂停' : '每 1.2 秒自动浇水，不用连续点击'}
          </span>
        </button>

        <div className="sheet-sub">
          一键剧本 <span>自动跑完</span>
        </div>
        <div className="demo-scripts">
          <button type="button" className="demo-script" onClick={() => startFresh('borrow')}>
            <b>新用户首借</b>
            <span>清零 + 首借</span>
          </button>
          <button type="button" className="demo-script" onClick={playDay}>
            <b>一天的图书馆</b>
            <span>连续 +19 滴</span>
          </button>
          <button
            type="button"
            className="demo-script"
            disabled={!profile || profile.stages.length < 5 || profile.stageIndex >= 4}
            onClick={() => jump(4)}
          >
            <b>一口气到开花</b>
            <span>直接看庆祝层</span>
          </button>
        </div>

        <div className="sheet-sub">
          手动演示 <span>单次行为</span>
        </div>
        <div className="demo-actions">
          {profile?.actions.map((action) => (
            <button
              key={action.type}
              type="button"
              className="demo-action"
              disabled={action.usedToday >= action.dailyCap}
              onClick={() => act(action.type)}
            >
              <span>
                {action.icon} {action.label}
              </span>
              <b>+{action.water}</b>
              <i>
                {Math.min(action.usedToday, action.dailyCap)}/{action.dailyCap}
              </i>
            </button>
          ))}
        </div>

        <div className="demo-row">
          <button type="button" onClick={() => boost(50)}>
            加速 +50
          </button>
          <button type="button" onClick={() => boost(100)}>
            加速 +100
          </button>
        </div>

        <details className="demo-advanced">
          <summary>
            高级：直接跳到阶段 <span>仅向前</span>
          </summary>
          <div className="demo-stages">
            {profile?.stages.map((stage, index) => (
              <button
                key={stage.name}
                type="button"
                className={index === profile.stageIndex ? 'on' : ''}
                disabled={index <= profile.stageIndex}
                onClick={() => jump(index)}
              >
                {stage.icon} {stage.name}
              </button>
            ))}
          </div>
        </details>

        <div className="sheet-links">
          <Link href="/admin" onClick={() => setDemoOpen(false)}>
            配置中心 →
          </Link>
          <button type="button" className="demo-reset" onClick={reset}>
            重置演示数据
          </button>
        </div>
      </aside>
    </>
  );
}
