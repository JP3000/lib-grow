'use client';

import { useGrowth } from './GrowthProvider';

export function Toast() {
  const { toast, clearToast } = useGrowth();
  if (!toast) return null;

  return (
    <button type="button" className="toast" onClick={clearToast}>
      {toast}
    </button>
  );
}
