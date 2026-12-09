'use client';

export function LoadingView() {
  return (
    <div className="view-inner">
      <div className="skeleton skeleton-hero" />
      <div className="skeleton skeleton-stat" />
      <div className="skeleton skeleton-line" />
    </div>
  );
}

export function ErrorView({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <div className="view-inner">
      <div className="empty-state">
        <div className="empty-emoji">🌱</div>
        <h2>小树没有长出来</h2>
        <p>{message ?? '请刷新页面后再试'}</p>
        <button type="button" className="primary-btn" onClick={onRetry}>
          重新加载
        </button>
      </div>
    </div>
  );
}
