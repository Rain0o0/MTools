import { useEffect, useRef, useState } from 'react';
import { usePlatform } from '../../platform/context';
import { ApiError, errorText, request } from '../../shared/api';
import type { Schemas } from '../../shared/api';
import './style.css';

const storageKey = 'mtools-lan-transfer-id';

export default function LanTransferPage() {
  const { catalog } = usePlatform();
  const entry = catalog?.items.find(
    (item) => item.manifest.tool_id === 'lan-transfer',
  );
  const [path, setPath] = useState('');
  const [bindIp, setBindIp] = useState('');
  const [peerIp, setPeerIp] = useState('');
  const [ttl, setTtl] = useState(30);
  const [consent, setConsent] = useState(false);
  const [transfer, setTransfer] = useState<Schemas['LanTransfer']>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const submitting = useRef(false);
  const active = transfer?.status === 'active';

  useEffect(() => {
    const controller = new AbortController();
    const id = sessionStorage.getItem(storageKey);
    if (id) {
      void request(
        '/tools/lan-transfer/operations/status/execute',
        'LanTransfer',
        {
          method: 'POST',
          body: JSON.stringify({
            contract_version: 1,
            parameters: { transfer_id: id },
          }),
          signal: controller.signal,
        },
      )
        .then((value) => {
          if (!controller.signal.aborted) setTransfer(value);
        })
        .catch((value: unknown) => {
          if (!controller.signal.aborted) {
            setError(errorText(value));
            if (value instanceof ApiError && value.status === 404)
              sessionStorage.removeItem(storageKey);
          }
        });
    }
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!transfer || transfer.status !== 'active') return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const value = await request(
          '/tools/lan-transfer/operations/status/execute',
          'LanTransfer',
          {
            method: 'POST',
            body: JSON.stringify({
              contract_version: 1,
              parameters: { transfer_id: transfer?.transfer_id },
            }),
            signal: controller.signal,
          },
        );
        if (!controller.signal.aborted) {
          setTransfer(value);
          setError('');
          if (value.status === 'active')
            timer = setTimeout(() => void refresh(), 2000);
        }
      } catch (value) {
        if (!controller.signal.aborted) {
          setError(errorText(value));
          timer = setTimeout(() => void refresh(), 5000);
        }
      }
    }
    timer = setTimeout(() => void refresh(), 2000);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [transfer?.transfer_id, transfer?.status]);

  async function start(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || active) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const file = await request('/tools/lan-transfer/files', 'LanFile', {
        method: 'POST',
        body: JSON.stringify({ path, shared_with_ai: false }),
      });
      const parameters: Schemas['LanStart'] = {
        file_id: file.file_id,
        bind_ip: bindIp,
        peer_ip: peerIp,
        ttl_minutes: ttl,
        allow_unencrypted: true,
      };
      const value = await request(
        '/tools/lan-transfer/operations/start/execute',
        'LanTransfer',
        {
          method: 'POST',
          body: JSON.stringify({ contract_version: 1, parameters }),
        },
      );
      setTransfer(value);
      sessionStorage.setItem(storageKey, value.transfer_id);
      setNotice(`下载已开放。文件引用：${file.file_id}；接收端打开下方链接。`);
    } catch (value) {
      setError(errorText(value));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  async function stop() {
    if (!transfer || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const value = await request(
        '/tools/lan-transfer/operations/stop/execute',
        'LanTransfer',
        {
          method: 'POST',
          body: JSON.stringify({
            contract_version: 1,
            parameters: { transfer_id: transfer.transfer_id },
          }),
        },
      );
      setTransfer(value);
      setNotice('下载入口已关闭，原文件保持不变。');
    } catch (value) {
      setError(errorText(value));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!transfer) return;
    try {
      await navigator.clipboard.writeText(transfer.download_url);
      setNotice('下载链接已复制。');
    } catch {
      setError('无法访问剪贴板，请手动选中并复制链接。');
    }
  }

  return (
    <>
      <header className="page-heading compact-heading">
        <div>
          <h1>{entry?.manifest.name ?? '局域网传文件'}</h1>
          <p>本机文件直达指定设备，接收端只需浏览器。</p>
        </div>
        <a className="text-link" href="#lan-help">
          使用说明 ↘
        </a>
      </header>
      {entry && entry.status !== 'available' ? (
        <p role="alert">{entry.reason ?? '当前环境不支持此工具'}</p>
      ) : null}
      <form className="lan-form" onSubmit={(event) => void start(event)}>
        <fieldset disabled={busy || active || entry?.status !== 'available'}>
          <label htmlFor="lan-path">本机文件完整路径</label>
          <input
            id="lan-path"
            value={path}
            onChange={(event) => setPath(event.target.value)}
            required
            placeholder="例如 D:\文件.zip"
          />
          <div className="lan-addresses">
            <div>
              <label htmlFor="lan-bind">本机局域网 IPv4</label>
              <input
                id="lan-bind"
                value={bindIp}
                onChange={(event) => setBindIp(event.target.value)}
                required
                placeholder="例如 192.168.1.2"
              />
            </div>
            <div>
              <label htmlFor="lan-peer">接收设备 IPv4</label>
              <input
                id="lan-peer"
                value={peerIp}
                onChange={(event) => setPeerIp(event.target.value)}
                required
                placeholder="例如 192.168.1.3"
              />
            </div>
            <div>
              <label htmlFor="lan-ttl">有效期（分钟）</label>
              <input
                id="lan-ttl"
                type="number"
                min="1"
                max="240"
                value={ttl}
                onChange={(event) => setTtl(Number(event.target.value))}
                required
              />
            </div>
          </div>
          <label className="lan-check">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              required
            />
            仅在可信局域网使用；我知晓文件和随机口令通过 HTTP 明文传输。
          </label>

          <button className="primary-button" type="submit" disabled={!consent}>
            {busy ? '处理中…' : '开放局域网下载'}
          </button>
        </fieldset>
      </form>
      {error ? <p role="alert">{error}</p> : null}
      {notice ? <p role="status">{notice}</p> : null}
      {transfer ? (
        <section className="lan-result" aria-label="传输状态">
          <h2>
            {transfer.status === 'active'
              ? '等待或正在下载'
              : transfer.status === 'expired'
                ? '已到期关闭'
                : '已停止'}
          </h2>
          <p>
            {transfer.name} · {transfer.size.toLocaleString()} 字节
          </p>
          <p>
            已发送 {transfer.bytes_sent.toLocaleString()} 字节 · 当前连接{' '}
            {transfer.active_downloads}
          </p>
          <p>
            仅允许 {transfer.peer_ip} · 到期时间{' '}
            {new Date(transfer.expires_at).toLocaleString()}
          </p>
          <label htmlFor="lan-url">接收端下载链接</label>
          <input id="lan-url" readOnly value={transfer.download_url} />
          <div className="lan-actions">
            <button
              type="button"
              onClick={() => void copyLink()}
              disabled={!active}
            >
              复制下载链接
            </button>
            <button
              type="button"
              onClick={() => void stop()}
              disabled={busy || !active}
            >
              停止分享
            </button>
          </div>
          <p>
            已发送字节包含重试数据，不代表接收端已保存完整文件；请在接收端确认下载完成后停止分享。
          </p>
        </section>
      ) : null}
      <details id="lan-help" className="lan-result">
        <summary>使用说明与安全边界</summary>
        <p>
          两台设备连接同一可信局域网。在命令提示符运行 ipconfig 查询双方
          IPv4，填写本机文件路径和地址。打开下载后，把链接复制到接收端浏览器。
        </p>
        <p>
          文件不会上传到云端，也不复制到媒体库；支持单段 HTTP Range
          续传。离开页面不会停止分享，关闭工具箱或到期会关闭入口。文件引用保留最长
          24 小时；重启后须重新开放下载。
        </p>
        <p>
          如果无法连接，请检查网络设备隔离与防火墙；仅允许接收 IP
          访问显示的端口，不要关闭整个防火墙。该工具不扫描设备、不修改防火墙、不开放主服务和目录，不支持
          Docker 模式。
        </p>
      </details>
    </>
  );
}
