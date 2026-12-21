import { useEffect, useState } from 'react';
import { errorText, request } from './api';
import type { Schemas } from './api';

const active = new Set(['queued', 'running', 'cancel_requested']);
const pageSize = 15;

export function VideoScenePanel({
  artifactId,
  canAdd,
  seek,
  add,
}: {
  artifactId: string;
  canAdd: boolean;
  seek: (seconds: number) => boolean;
  add: (start: number, end: number) => void;
}) {
  const [threshold, setThreshold] = useState(10);
  const [job, setJob] = useState<Schemas['Job']>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [ignored, setIgnored] = useState<number[]>([]);
  const [visible, setVisible] = useState(pageSize);
  const pendingId = job && active.has(job.status) ? job.job_id : undefined;
  const result = job?.status === 'succeeded' ? job.video_scenes : undefined;
  const cuts = result?.cuts.filter((cut) => !ignored.includes(cut)) ?? [];
  const boundaries = result
    ? [0, ...cuts, ...(result.truncated ? [] : [result.duration])]
    : [];

  useEffect(() => {
    if (!pendingId) return;
    let stopped = false;
    let timer: number | undefined;
    async function poll(id: string) {
      try {
        const value = await request(`/jobs/${id}`, 'Job');
        if (stopped) return;
        setJob(value);
        setError('');
        if (!active.has(value.status)) return;
      } catch (value) {
        if (stopped) return;
        setError(errorText(value));
      }
      timer = window.setTimeout(() => void poll(id), 1200);
    }
    timer = window.setTimeout(() => void poll(pendingId), 600);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [pendingId]);

  async function detect() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const value = await request(
        '/tools/video-editor/operations/detect-scenes/execute',
        'Job',
        {
          method: 'POST',
          body: JSON.stringify({
            contract_version: 1,
            parameters: { artifact_id: artifactId, threshold },
          }),
        },
      );
      setIgnored([]);
      setVisible(pageSize);
      setJob(value);
    } catch (value) {
      setError(errorText(value));
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    if (!pendingId) return;
    setBusy(true);
    try {
      setJob(
        await request(`/jobs/${pendingId}/cancel`, 'Job', { method: 'POST' }),
      );
    } catch (value) {
      setError(errorText(value));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="video-composition" aria-label="场景切换检测">
      <h3>场景切换检测</h3>
      <p className="muted">
        先找切点，再跳到对应位置预览。只有选中的片段才会加入剪辑，原文件不变。
      </p>
      <details>
        <summary>检测灵敏度</summary>
        <label className="media-field">
          差异阈值（1–50，越低越灵敏）
          <input
            type="number"
            min={1}
            max={50}
            step={1}
            value={threshold}
            disabled={busy || !!pendingId}
            onChange={(event) => setThreshold(event.target.valueAsNumber || 0)}
          />
        </label>
      </details>
      <div className="media-row">
        <button
          type="button"
          disabled={busy || !!pendingId || threshold < 1 || threshold > 50}
          onClick={() => void detect()}
        >
          检测场景切换
        </button>
        {pendingId && (
          <button
            type="button"
            disabled={busy || job?.status === 'cancel_requested'}
            onClick={() => void cancel()}
          >
            取消检测
          </button>
        )}
      </div>
      {job && !result && <p role="status">{job.stage}</p>}
      {(error || job?.error) && <p role="alert">{error || job?.error}</p>}
      {notice && <p role="status">{notice}</p>}
      {result && (
        <>
          <p role="status">
            {result.cuts.length
              ? `检测到 ${result.cuts.length} 个切点`
              : '未检测到明显的场景切换。'}
          </p>
          {result.truncated && (
            <p className="muted">仅返回前 500 个切点，末尾未列为候选片段。</p>
          )}
          {ignored.length > 0 && (
            <button type="button" onClick={() => setIgnored([])}>
              恢复已忽略的切点
            </button>
          )}
          {result.cuts.length > 0 && !canAdd && (
            <p className="muted">剪辑列表已满（16 段）。</p>
          )}
          {result.cuts.length > 0 && (
            <ol>
              {boundaries
                .slice(0, -1)
                .slice(0, visible)
                .map((start, index) => {
                  const end = boundaries[index + 1];
                  const label = `${start.toFixed(3)}–${end.toFixed(3)} 秒`;
                  return (
                    <li key={start}>
                      <div className="media-row">
                        <span>{label}</span>
                        <button
                          type="button"
                          aria-label={`预览 ${label}`}
                          onClick={() => {
                            setNotice(
                              seek(start)
                                ? ''
                                : '当前视频还不能定位，请等待加载，或使用支持预览的格式。',
                            );
                          }}
                        >
                          跳到起点
                        </button>
                        <button
                          type="button"
                          disabled={!canAdd}
                          aria-label={`加入剪辑 ${label}`}
                          onClick={() => {
                            add(start, end);
                            setNotice(`已加入剪辑：${label}`);
                          }}
                        >
                          加入剪辑
                        </button>
                        {cuts.includes(end) && (
                          <button
                            type="button"
                            aria-label={`忽略 ${end.toFixed(3)} 秒切点`}
                            onClick={() =>
                              setIgnored((value) => [...value, end])
                            }
                          >
                            忽略右侧切点
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
            </ol>
          )}
          {boundaries.length - 1 > visible && (
            <button
              type="button"
              onClick={() => setVisible((value) => value + pageSize)}
            >
              显示更多片段
            </button>
          )}
        </>
      )}
    </section>
  );
}
