'use client';

import { useCallback, useEffect, useState } from 'react';

type Status = { kind: 'ok' | 'err'; text: string } | null;

export function AdminView() {
  const [raw, setRaw] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/config', { cache: 'no-store' });
      if (!response.ok) throw new Error('读取配置失败');
      const config = await response.json();
      setRaw(JSON.stringify(config, null, 2));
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
      const response = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || '保存失败');
      setStatus({
        kind: 'ok',
        text: '配置已保存。新数值从下一次行为开始生效，历史流水不会被改写。',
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
      const response = await fetch('/api/demo/rebuild', { method: 'POST' });
      if (!response.ok) throw new Error('重算失败');
      const data = (await response.json()) as { total: number };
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
      const response = await fetch('/api/demo/reset', { method: 'POST' });
      if (!response.ok) throw new Error('重置失败');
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
        这里的修改会直接写入 demo 配置：阶段阈值、行为浇水值、每日上限、称号规则都可以改，代码里没有写死任何数值。
      </p>

      {status && <div className={`status ${status.kind}`}>{status.text}</div>}

      <div className="admin-card">
        <div className="admin-card-head">
          <h3>growth.config.json</h3>
          <span>{loading ? '读取中…' : '可编辑'}</span>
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
          <h3>接口一览</h3>
          <span>Demo API</span>
        </div>
        <ul className="api-list">
          <li><code>GET /api/growth/me</code><span>成长主页 ViewModel</span></li>
          <li><code>POST /api/demo/action</code><span>模拟一次图书馆行为</span></li>
          <li><code>POST /api/demo/boost</code><span>演示加速</span></li>
          <li><code>POST /api/demo/jump</code><span>跳到指定阶段</span></li>
          <li><code>POST /api/demo/rebuild</code><span>从账本重算</span></li>
          <li><code>GET / PUT /api/config</code><span>读写成长配置</span></li>
        </ul>
      </div>

      <p className="admin-footnote">
        未解锁称号的阈值不会下发给前端，所以页面只能显示剪影和模糊提示。
      </p>
    </div>
  );
}
