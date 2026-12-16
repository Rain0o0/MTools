import { useEffect, useRef, useState } from 'react';
import { errorText, request } from '../../shared/api';
import type { Schemas } from '../../shared/api';
import './style.css';

export default function AuthenticatorPage() {
  const [items, setItems] = useState<Schemas['AuthAccount'][]>([]);
  const [storagePath, setStoragePath] = useState('');
  const [remark, setRemark] = useState('');
  const [uri, setUri] = useState('');
  const [file, setFile] = useState<File>();
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const expiry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(expiry.current), []);
  useEffect(() => {
    const controller = new AbortController();
    void request(
      '/tools/authenticator/operations/manage/execute',
      'AuthResult',
      {
        method: 'POST',
        body: JSON.stringify({
          contract_version: 1,
          parameters: { action: 'list' },
        }),
        signal: controller.signal,
      },
    )
      .then((value) => {
        if (controller.signal.aborted) return;
        setItems(value.items ?? []);
        setStoragePath(value.storage_path ?? '');
        setResult(`已加载 ${(value.items ?? []).length} 个账户`);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult(errorText(error));
      });
    return () => controller.abort();
  }, []);

  async function operate(
    parameters: Partial<Schemas['AuthParameters']> &
      Pick<Schemas['AuthParameters'], 'action'>,
  ) {
    if (active.current) return;
    active.current = true;
    clearTimeout(expiry.current);
    setBusy(true);
    setResult('');
    try {
      const value = await request(
        '/tools/authenticator/operations/manage/execute',
        'AuthResult',
        {
          method: 'POST',
          body: JSON.stringify({ contract_version: 1, parameters }),
        },
      );
      if (parameters.action === 'list') {
        setItems(value.items ?? []);
        setStoragePath(value.storage_path ?? '');
      }
      if (value.code) {
        setResult(
          `验证码：${value.code}（获取时剩余 ${value.remaining} 秒，请及时使用）`,
        );
        expiry.current = setTimeout(
          () => setResult('验证码已过期，请重新获取'),
          (value.remaining ?? 0) * 1000,
        );
      } else
        setResult(
          value.message || `已加载 ${(value.items ?? []).length} 个账户`,
        );
      if (parameters.action === 'add' || parameters.action === 'scan') {
        setUri('');
        setFile(undefined);
      }
      if (parameters.action !== 'list' && parameters.action !== 'code') {
        const updated = await request(
          '/tools/authenticator/operations/manage/execute',
          'AuthResult',
          {
            method: 'POST',
            body: JSON.stringify({
              contract_version: 1,
              parameters: { action: 'list' },
            }),
          },
        );
        setItems(updated.items ?? []);
      }
    } catch (error) {
      setResult(errorText(error));
    } finally {
      active.current = false;
      setBusy(false);
    }
  }

  async function scan() {
    if (!file || file.size > 524288) {
      setResult('请选择不超过 512 KiB 的图片');
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    await operate({ action: 'scan', image_base64: btoa(binary), remark });
  }

  return (
    <section className="auth-workspace">
      <h1>身份验证器</h1>
      <p>
        离线扫描 SVG、PNG、JPEG 二维码，管理 TOTP 动态验证码。密钥使用 Windows
        当前用户加密，不上传、不返回密钥。
      </p>
      <p>旧版账户文件保持不变；本版使用独立加密存储。Docker 暂不支持。</p>
      <label>
        备注
        <input
          value={remark}
          maxLength={200}
          onChange={(e) => setRemark(e.target.value)}
        />
      </label>
      <label>
        二维码图片（最大 512 KiB）
        <input
          type="file"
          accept=".svg,.png,.jpg,.jpeg,.webp,.bmp"
          disabled={busy}
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </label>
      <button disabled={busy || !file} onClick={() => void scan()}>
        扫描并保存
      </button>
      <details>
        <summary>手动导入 TOTP URI</summary>
        <label>
          TOTP URI
          <input
            type="password"
            autoComplete="off"
            value={uri}
            onChange={(e) => setUri(e.target.value)}
          />
        </label>
        <button
          disabled={busy || !uri}
          onClick={() => void operate({ action: 'add', uri, remark })}
        >
          导入账户
        </button>
      </details>
      <button disabled={busy} onClick={() => void operate({ action: 'list' })}>
        刷新账户列表
      </button>
      <p role="status">{busy ? '处理中…' : result}</p>
      {storagePath && (
        <details>
          <summary>账户存储位置</summary>
          <code>{storagePath}</code>
        </details>
      )}
      <ul>
        {items.map((item) => (
          <li key={item.account_id}>
            <strong>{item.remark || item.issuer || '未命名账户'}</strong> ·{' '}
            {item.digits} 位 / {item.period} 秒
            <button
              disabled={busy}
              onClick={() =>
                void operate({ action: 'code', account_id: item.account_id })
              }
            >
              获取验证码
            </button>
            <button
              disabled={busy || !remark.trim()}
              onClick={() =>
                void operate({
                  action: 'rename',
                  account_id: item.account_id,
                  remark,
                })
              }
            >
              使用上方备注重命名
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(`删除账户“${item.remark}”？此操作不可撤销。`)
                )
                  void operate({
                    action: 'delete',
                    account_id: item.account_id,
                  });
              }}
            >
              删除
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
