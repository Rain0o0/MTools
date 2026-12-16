import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorText, request } from '../../shared/api';
import type { Schemas } from '../../shared/api';
import { JobResult, MediaPreview } from '../../shared/media-workbench';

type Task = Schemas['StudioTask'];
type Job = Schemas['Job'];
type Artifact = Schemas['Artifact'];
const base = '/tools/audio-studio/operations/';
const active = new Set(['running', 'queued', 'cancel_requested']);

export default function Page() {
  const [env, setEnv] = useState<Schemas['StudioEnvironment']>();
  const [index, setIndex] = useState(0);
  const [job, setJob] = useState<Job>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [takes, setTakes] = useState<Artifact[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [sample, setSample] = useState<File>();
  const [backend, setBackend] = useState('cpu');
  const [online, setOnline] = useState(false);
  const [consent, setConsent] = useState(false);
  const [text, setText] = useState('');
  const [style, setStyle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [seconds, setSeconds] = useState(10);
  const selected = env?.models[index];
  const model = selected?.id;
  const song = model === 'ace-step-1.5-turbo-q8';
  const music = song || model?.startsWith('stable-');
  const vox = model === 'voxcpm2-q8';
  const needsSample =
    model === 'index-2.5-q8' || model === 'cosyvoice3-0.5b-q8';
  const locked = busy || !!(job && active.has(job.status));

  useEffect(() => {
    const c = new AbortController();
    request(base + 'environment/execute', 'StudioEnvironment', {
      method: 'POST',
      signal: c.signal,
      body: JSON.stringify({ contract_version: 1, parameters: {} }),
    })
      .then(setEnv)
      .catch((e: unknown) => {
        if (!c.signal.aborted) setError(errorText(e));
      });
    return () => c.abort();
  }, [refresh]);

  useEffect(() => {
    if (!job || !active.has(job.status)) return;
    const c = new AbortController();
    const timer = setInterval(() => {
      request('/jobs/' + job.job_id, 'Job', { signal: c.signal })
        .then((value) => {
          if (c.signal.aborted) return;
          setJob(value);
          if (!active.has(value.status)) setRefresh((n) => n + 1);
        })
        .catch((e: unknown) => {
          if (!c.signal.aborted) setError(errorText(e));
        });
    }, 1500);
    return () => {
      c.abort();
      clearInterval(timer);
    };
  }, [job]);

  async function run(action: Task['action']) {
    if (locked || !selected) return;
    setBusy(true);
    setError('');
    try {
      const parameters: Partial<Task> = { action };
      if (action === 'generate') {
        Object.assign(parameters, { model, text });
        if (music) parameters.seconds = seconds;
        if (song) parameters.lyrics = lyrics;
        if (needsSample || (vox && !sample)) parameters.style = style;
        if (sample && (needsSample || vox)) {
          if (!consent) throw new Error('请先确认参考声音使用授权。');
          if (sample.size > 20000000)
            throw new Error('参考音频不能超过 20 MB。');
          const item = await request(
            '/artifacts/upload?name=' + encodeURIComponent(sample.name),
            'Artifact',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/octet-stream' },
              body: sample,
            },
          );
          parameters.artifact_id = item.artifact_id;
          parameters.voice_consent = true;
        }
      } else {
        parameters.allow_network = online;
        if (action === 'setup') parameters.backend = backend as Task['backend'];
        else parameters.model = model;
      }
      const next = await request(base + 'run/execute', 'Job', {
        method: 'POST',
        body: JSON.stringify({ contract_version: 1, parameters }),
      });
      const last = job?.result;
      if (last) setTakes((prev) => [last, ...prev].slice(0, 5));
      setJob(next);
      setOnline(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  async function cancel() {
    if (!job) return;
    try {
      setJob(
        await request('/jobs/' + job.job_id + '/cancel', 'Job', {
          method: 'POST',
        }),
      );
    } catch (e) {
      setError(errorText(e));
    }
  }
  return (
    <div className="media-workspace workflow-workspace">
      <header className="page-heading">
        <div>
          <p className="eyebrow">媒体工具 · YoVoice</p>
          <h1>音频创作</h1>
          <p>
            在本机生成配音、音效或音乐。按字幕时间轴配音请使用{' '}
            <Link to="/tools/subtitle-speaker">字幕生成音频</Link>。
          </p>
        </div>
      </header>
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          void run('generate');
        }}
      >
        <fieldset disabled={locked}>
          <label className="media-field">
            创作模型
            <select
              value={index}
              onChange={(e) => {
                setIndex(Number(e.target.value));
                setSample(undefined);
                setConsent(false);
                setOnline(false);
                setStyle('');
              }}
            >
              {env?.models.map((m, i) => (
                <option key={m.id} value={i}>
                  {m.label} · {m.installed ? '已安装' : m.size}
                </option>
              ))}
            </select>
          </label>
          <div className="media-row">
            <span role="status">
              {env ? env.message + ' ' + env.engine : '检查本地环境…'}
            </span>
            <button
              type="button"
              onClick={() => {
                setError('');
                setRefresh((n) => n + 1);
              }}
            >
              刷新
            </button>
          </div>
          {env?.available && (
            <details>
              <summary>内核与模型管理</summary>
              <p>
                下载需要联网，占用本机磁盘。切换内核会影响后续任务，NVIDIA
                显卡可选 CUDA。
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={online}
                  onChange={(e) => setOnline(e.target.checked)}
                />
                允许本次联网安装
              </label>
              <div className="media-row">
                <label>
                  后端{' '}
                  <select
                    value={backend}
                    onChange={(e) => setBackend(e.target.value)}
                  >
                    {['cpu', 'cuda', 'vulkan', 'metal'].map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={!online}
                  onClick={() => void run('setup')}
                >
                  安装或切换内核
                </button>
                <button
                  type="button"
                  disabled={!online || selected?.installed}
                  onClick={() => void run('download')}
                >
                  下载所选模型 · {selected?.size}
                </button>
              </div>
            </details>
          )}
          {env?.available && (!env.engine || !selected?.installed) && (
            <p className="notice">请展开「内核与模型管理」安装缺少的组件。</p>
          )}
          <label className="media-field">
            {music ? '声音描述（建议英文）' : '台词'}
            <textarea
              required
              rows={4}
              maxLength={4000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                music
                  ? 'Soft crystalline chimes, warm and clear'
                  : '输入需要朗读的文字'
              }
            />
          </label>
          {(vox || needsSample) && (
            <div key={model}>
              <label className="media-field">
                参考音频（1–600 秒，最多 20 MB{vox ? '，留空设计新音色' : ''}）
                <input
                  type="file"
                  accept="audio/*"
                  required={needsSample}
                  onChange={(e) => {
                    setSample(e.target.files?.[0]);
                    setConsent(false);
                  }}
                />
              </label>
              {sample && (
                <label>
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  我有权使用此声音进行合成
                </label>
              )}
              {(!vox || !sample) && (
                <label className="media-field">
                  {vox ? '音色描述' : '情绪或演绎指令'}
                  <input
                    maxLength={300}
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                  />
                </label>
              )}
            </div>
          )}
          {song && (
            <label className="media-field">
              歌词（留空生成纯音乐）
              <textarea
                maxLength={3000}
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
              />
            </label>
          )}
          {music && (
            <label className="media-field">
              时长（秒）
              <input
                type="number"
                min={1}
                max={120}
                required
                value={seconds}
                onChange={(e) => setSeconds(Number(e.target.value))}
              />
            </label>
          )}
          <button
            className="primary"
            disabled={!selected?.installed || !env?.engine || !text.trim()}
          >
            生成 WAV
          </button>
        </fieldset>
      </form>
      {job && <JobResult job={job} onCancel={() => void cancel()} />}
      {takes.length > 0 && (
        <section className="panel">
          <h2>对比试听</h2>
          {takes.map((item, i) => (
            <div key={item.artifact_id}>
              <p>
                前 {i + 1} 版 · {item.name}
              </p>
              <MediaPreview artifact={item} />
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
