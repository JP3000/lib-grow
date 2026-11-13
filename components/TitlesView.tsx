'use client';

import type { TitleItem } from '@/lib/types';
import { useGrowth } from './GrowthProvider';
import { ErrorView, LoadingView } from './States';

function TitleCard({ title }: { title: TitleItem }) {
  if (title.unlocked) {
    return (
      <article className="title-card unlocked">
        <div className="orb">{title.icon}</div>
        <div className="t-name">{title.name}</div>
      </article>
    );
  }

  return (
    <article className="title-card locked">
      <div className="orb" aria-hidden="true" />
      <div className="t-name">待解锁</div>
      <p className="t-hint">{title.hint}</p>
    </article>
  );
}

export function TitlesView() {
  const { profile, loading, error, refresh } = useGrowth();

  if (loading) return <LoadingView />;
  if (error || !profile) return <ErrorView message={error} onRetry={refresh} />;

  const stageTitles = profile.titles.filter((title) => title.kind === 'stage');
  const specialTitles = profile.titles.filter((title) => title.kind === 'special');
  const unlockedCount = profile.titles.filter((title) => title.unlocked).length;

  return (
    <div className="view-inner">
      <div className="view-head">
        <h2>只升不降</h2>
        <p>已解锁 {unlockedCount} / {profile.titles.length} 枚。不做排名，也不会被收回。</p>
      </div>

      <section className="title-section">
        <h3>成长称号</h3>
        <div className="title-grid">
          {stageTitles.map((title) => (
            <TitleCard key={title.code} title={title} />
          ))}
        </div>
      </section>

      <section className="title-section">
        <h3>特殊称号</h3>
        <div className="title-grid">
          {specialTitles.map((title) => (
            <TitleCard key={title.code} title={title} />
          ))}
        </div>
      </section>

      <p className="title-note">未解锁的称号只显示剪影与模糊提示，不展示精确进度。</p>
    </div>
  );
}
