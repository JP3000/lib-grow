'use client';

import { useGrowth } from './GrowthProvider';
import { ErrorView, LoadingView } from './States';

export function RecordsView() {
  const { profile, loading, error, refresh } = useGrowth();

  if (loading) return <LoadingView />;
  if (error || !profile) return <ErrorView message={error} onRetry={refresh} />;

  return (
    <div className="view-inner">
      <div className="view-head">
        <h2>行为即浇水</h2>
        <p>每一次使用图书馆，都会自动变成水滴，不需要领取。</p>
      </div>

      {profile.records.length > 0 ? (
        <div className="records">
          {profile.records.map((record) => (
            <div key={record.id} className="record">
              <div className="record-icon">{record.icon}</div>
              <div className="record-main">
                <div className="record-label">{record.label}</div>
                <div className="record-time">
                  {record.date} {record.time}
                </div>
              </div>
              <div className="record-gain">+{record.water}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-emoji">🌱</div>
          <h2>还没有浇水记录</h2>
          <p>去图书馆转一圈，小树就会自己长大。</p>
        </div>
      )}

      <p className="sync-note">数据同步自借阅 / 门禁 / 座位预约 / 活动签到系统</p>
    </div>
  );
}
