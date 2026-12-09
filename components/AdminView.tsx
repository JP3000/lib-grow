'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  getConfig,
  rebuildFromLedger,
  resetDemo,
  updateConfig,
} from '@/lib/client-api';
import { useGrowth } from './GrowthProvider';

type Status = { kind: 'ok' | 'err'; text: string } | null;

export function AdminView() {
  const { refresh } = useGrowth();
  const [raw, setRaw] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRaw(JSON.stringify(getConfig(), null, 2));
    } catch (error) {
      setStatus({ kind: 'err', text: error instanceof Error ? error.message : '读取配置失败' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setBusy(true);
    setStatus(null);
    try {
      const parsed = JSON.parse(raw);
      updateConfig(parsed);
      await refresh();
      setStatus({
        kind: 'ok',
        text: '配置已保存到当前浏览器。新数值从下一次行为开始生效，历史流水不会被改写。',
      });
      await load();
    } catch (error) {
      setStatus({
        kind: 'err',
        text: error instanceof SyntaxError ? 'JSON 格式错误，请检查后再保存' : error instanceof Error ? error.message : '保存失败',
      });
    } finally {
      setBusy(false);
    }
  }

  async function rebuild() {
    setBusy(true);
    setStatus(null);
    try {
      const data = rebuildFromLedger();
      await refresh();
      setStatus({
        kind: 'ok',
        text: `已从浇水账本重算完成，当前累计 ${data.total} 滴。阶段与已解锁称号不会回退。`,
      });
    } catch (error) {
      setStatus({ kind: 'err', text: error instanceof Error ? error.message : '重算失败' });
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setBusy(true);
    setStatus(null);
    try {
      resetDemo();
      await refresh();
      await load();
      setStatus({ kind: 'ok', text: '已恢复种子数据，可以重新开始演示。' });
    } catch (error) {
      setStatus({ kind: 'err', text: error instanceof Error ? error.message : '重置失败' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="view-inner admin">
      <p className="admin-intro">
        这里的修改会直接写入当前浏览器的本地数据：阶段阈值、行为浇水值、每日上限、称号规则都可以改，代码里没有写死任何数值。
      </p>

      {status && <div className={`status ${status.kind}`}>{status.text}</div>}

      <div className="admin-card">
        <div className="admin-card-head">
          <h3>成长配置 JSON</h3>
          <span>{loading ? '读取中…' : '仅保存在当前浏览器'}</span>
        </div>
        <textarea
          value={raw}
          onChange={(event) => setRaw(event.target.value)}
          spellCheck={false}
          disabled={loading || busy}
          aria-label="成长配置 JSON"
        />
        <div className="admin-actions">
          <button type="button" className="primary-btn" onClick={save} disabled={busy || loading}>
            {busy ? '处理中…' : '保存配置'}
          </button>
          <button type="button" className="ghost-btn" onClick={load} disabled={busy}>
            重新加载
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <h3>可重放账本</h3>
          <span>Replayable</span>
        </div>
        <p className="admin-copy">
          累计值不直接信任快照。点一下重算，系统会用「浇水账本」重新求和，并重新判定称号——这正是事件驱动架构的用处。
        </p>
        <div className="admin-actions">
          <button type="button" className="ghost-btn" onClick={rebuild} disabled={busy}>
            从流水重算
          </button>
          <button type="button" className="danger-btn" onClick={reset} disabled={busy}>
            恢复种子数据
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <h3>数据存放</h3>
          <span>localStorage</span>
        </div>
        <ul className="api-list">
          <li><code>lib-grow:db:v1</code><span>配置、行为事件、浇水流水、成长快照</span></li>
          <li><code>刷新不丢</code><span>换浏览器或清除站点数据会回到种子状态</span></li>
        </ul>
      </div>

      <p className="admin-footnote">
        未解锁称号的名称、图标和阈值不会进入页面 ViewModel，所以只能显示剪影和模糊提示。
      </p>
    </div>
  );
}
