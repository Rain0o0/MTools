import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from './context';
import { MediaEnvironmentPanel } from './media-environment';
import { errorText, request } from '../shared/api';
import type { Schemas } from '../shared/api';
import { JobResult } from '../shared/media-workbench';

const names: Record<string, string> = {
  'image-editor': '图片编辑',
  'video-editor': '视频编辑',
  'audio-editor': '音频编辑',
  'media-library': '媒体文件',
};

export default function MediaJobsPage() {
  const retention = usePlatform().capabilities?.artifact_retention_hours ?? 24;
  const [jobs, setJobs] = useState<Schemas['JobList']>({ items: [] });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const refresh = useCallback(async () => {
    setJobs(await request('/jobs', 'JobList'));
  }, []);
  useEffect(() => {
    let disposed = false;
    async function poll() {
      try {
        const nextJobs = await request('/jobs', 'JobList');
        if (!disposed) {
          setJobs(nextJobs);
        }
      } catch (value) {
        if (!disposed) setError(errorText(value));
      }
    }
    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, 2000);
    return () => {
      disposed = true;
      clearInterval(timer);
    };
  }, []);

  async function cancel(id: string) {
    try {
      await request(`/jobs/${id}/cancel`, 'Job', { method: 'POST' });
      await refresh();
    } catch (value) {
      setError(errorText(value));
    }
  }
  async function clear() {
    setBusy(true);
    setError('');
    try {
      setJobs(await request('/artifacts', 'JobList', { method: 'DELETE' }));
      setConfirmClear(false);
    } catch (value) {
      setError(errorText(value));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="page-heading">
        <div>
          <h1>任务</h1>
          <p>
            查看媒体处理结果。AI
            按明确用户指令直接调用，无需在此审批。记录和临时文件保留 {retention}{' '}
            小时。
          </p>
        </div>
        <button
          onClick={() => {
            void refresh().catch((value: unknown) =>
              setError(errorText(value)),
            );
          }}
        >
          刷新记录
        </button>
      </header>
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {jobs.items.length === 0 ? (
        <section className="empty">
          <h2>暂时没有处理任务</h2>
          <p>
            从<Link to="/tools/image-editor">图片编辑</Link>、
            <Link to="/tools/video-editor">视频编辑</Link>或
            <Link to="/tools/audio-editor">音频编辑</Link>开始。
          </p>
        </section>
      ) : (
        <div className="media-job-list">
          {jobs.items.map((job) => (
            <div key={job.job_id}>
              <div className="media-row">
                <Link to={`/tools/${job.tool_id}`}>{names[job.tool_id]}</Link>
                <time>{new Date(job.created_at).toLocaleString()}</time>
              </div>
              <JobResult
                job={job}
                onCancel={() => {
                  void cancel(job.job_id);
                }}
              />
            </div>
          ))}
        </div>
      )}
      <details className="tool-help">
        <summary>清理记录与临时文件</summary>
        <p>
          清理本工作区已结束的处理记录和闲置媒体文件。正在处理的输入与已下载到其他目录的文件会保留。AI
          自建临时文件会在保留期后清理；已加入资源库的文件和本机原文件引用会保留。
        </p>
        {confirmClear ? (
          <div className="media-row">
            <button
              disabled={busy}
              onClick={() => {
                void clear();
              }}
            >
              确认清理已结束记录与闲置文件
            </button>
            <button onClick={() => setConfirmClear(false)}>保留文件</button>
          </div>
        ) : (
          <button onClick={() => setConfirmClear(true)}>清理本工作区</button>
        )}
      </details>
      <MediaEnvironmentPanel />
    </>
  );
}
