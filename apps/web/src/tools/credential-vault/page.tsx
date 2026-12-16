import { useEffect, useRef, useState } from 'react';
import { errorText, request } from '../../shared/api';
import type { Schemas } from '../../shared/api';
import './style.css';

type Parameters = Partial<Schemas['VaultParameters']> &
  Pick<Schemas['VaultParameters'], 'action'>;
type Entry = Schemas['Credential'];

export default function VaultPage() {
  const [initialized, setInitialized] = useState<boolean | null>(null);
  const [initializationError, setInitializationError] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const session = useRef('');
  const [items, setItems] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<Entry>();
  const editDialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLElement>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [expires, setExpires] = useState('');
  const [file, setFile] = useState<File>();
  const [bundle, setBundle] = useState<File>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const [offset, setOffset] = useState(0);
  const [editing, setEditing] = useState<Entry>();
  const [replaceContent, setReplaceContent] = useState(false);
  const [query, setQuery] = useState('');
  const [total, setTotal] = useState(0);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [searchBusy, setSearchBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  async function call(parameters: Parameters, signal?: AbortSignal) {
    return request(
      '/tools/credential-vault/operations/manage/execute',
      'VaultResult',
      {
        method: 'POST',
        signal,
        body: JSON.stringify({ contract_version: 1, parameters }),
      },
    );
  }

  function clear() {
    setToken('');
    session.current = '';
    setItems([]);
    setSelected(undefined);
    setContent('');
    setDescription('');
    setTitle('');
    setFile(undefined);
    setPassword('');
    setEditing(undefined);
    setReplaceContent(false);
    setQuery('');
    setTotal(0);
    setNextOffset(null);
  }

  useEffect(() => {
    let mounted = true;
    void call({ action: 'status' })
      .then((v) => {
        if (mounted) setInitialized(v.initialized ?? false);
      })
      .catch((e) => {
        if (mounted) setInitializationError(errorText(e));
      });
    return () => {
      mounted = false;
      if (session.current)
        void call({ action: 'lock', token: session.current }).catch(
          () => undefined,
        );
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    const timer = setTimeout(() => {
      clear();
      setMessage('会话已到期，请重新输入主密码');
    }, 900000);
    return () => clearTimeout(timer);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    let live = true;
    const timer = setTimeout(() => {
      setSearchBusy(true);
      void call({ action: 'list', token, query, offset }, controller.signal)
        .then((value) => {
          if (!live) return;
          setItems(value.items ?? []);
          setTotal(value.total ?? 0);
          setNextOffset(value.next_offset ?? null);
        })
        .catch((error) => {
          if (live) setMessage(errorText(error));
        })
        .finally(() => {
          if (live) setSearchBusy(false);
        });
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [token, query, offset, revision]);

  useEffect(() => {
    const dialog = editDialog.current;
    if (editing && !dialog?.open) {
      dialog?.showModal();
      dialog?.querySelector<HTMLInputElement>('input[name="title"]')?.focus();
    } else if (!editing && dialog?.open) dialog.close();
  }, [editing]);

  useEffect(() => {
    if (selected) preview.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  function cancelEdit() {
    setEditing(undefined);
    setReplaceContent(false);
    setTitle('');
    setDescription('');
    setContent('');
    setExpires('');
    setFile(undefined);
  }

  function beginEdit(entry: Entry) {
    setEditing(entry);
    setMessage('');
    setReplaceContent(false);
    setTitle(entry.title);
    setDescription(entry.description ?? '');
    setContent('');
    setFile(undefined);
    const date = entry.expires_at ? new Date(entry.expires_at) : undefined;
    setExpires(
      date
        ? new Date(date.getTime() - date.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16)
        : '',
    );
    setSelected(undefined);
  }

  async function run(action: Parameters['action'], recordId = '') {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setMessage('');
    try {
      const parameters: Parameters = {
        action,
        token,
        record_id: recordId,
        offset,
        query,
      };
      if (action === 'create' || action === 'unlock' || action === 'restore')
        parameters.password = password;
      if (action === 'restore') {
        if (!bundle) throw new Error('请选择迁移文件');
        parameters.bundle = await bundle.text();
      }
      if (action === 'add' || action === 'update') {
        parameters.preserve_content =
          action === 'update' && !replaceContent && !file;
        let data = content;
        if (file) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          let binary = '';
          for (const byte of bytes) binary += String.fromCharCode(byte);
          data = btoa(binary);
        }
        parameters.record = {
          id: '',
          expired: false,
          title,
          description,
          content: data,
          kind: file
            ? file.type.startsWith('image/')
              ? 'image'
              : 'file'
            : 'text',
          filename: file?.name ?? '',
          expires_at: expires ? new Date(expires).toISOString() : null,
        };
      }
      const value = await call(parameters);
      setPassword('');
      if (action === 'unlock') {
        setInitialized(true);
        session.current = value.token ?? '';
        setToken(session.current);
        setOffset(0);
      }
      if (action === 'lock') clear();
      if (action === 'create' || action === 'restore') setInitialized(true);
      if (action === 'list') {
        setItems(value.items ?? []);
        setTotal(value.total ?? 0);
        setNextOffset(value.next_offset ?? null);
      }
      if (action === 'read') setSelected(value.items?.[0]);
      if (action === 'export' && value.bundle) {
        download(
          new Blob([value.bundle], { type: 'application/octet-stream' }),
          'credentials.mtools-vault',
        );
      }
      if (action === 'add' || action === 'update' || action === 'delete') {
        setSelected(undefined);
        setContent('');
        setFile(undefined);
        setDescription('');
        setTitle('');
        if (token) {
          setOffset(0);
          setRevision((value) => value + 1);
        }
        cancelEdit();
      }
      setMessage(value.message || '操作完成');
    } catch (e) {
      setMessage(errorText(e));
      setPassword('');
    } finally {
      active.current = false;
      setBusy(false);
    }
  }

  function download(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function saveAttachment(entry: Entry) {
    try {
      const bytes = Uint8Array.from(atob(entry.content ?? ''), (c) =>
        c.charCodeAt(0),
      );
      download(
        new Blob([bytes], { type: 'application/octet-stream' }),
        (entry.filename ?? '').split(/[\\/]/).pop() || 'credential.bin',
      );
    } catch {
      setMessage('附件内容损坏，无法导出');
    }
  }

  const editor = (
    <form
      className="vault-form"
      onSubmit={(event) => {
        event.preventDefault();
        void run(editing ? 'update' : 'add', editing?.id ?? '');
      }}
    >
      <fieldset
        id="vault-entry-editor"
        className={`vault-editor vault-panel ${token ? 'is-wide' : ''}`}
        disabled={busy}
      >
        <legend>
          {editing ? '更新单条凭据' : '新增凭据（只写导入无需解锁）'}
        </legend>
        {editing && (
          <>
            <p>正在更新：{editing.title}。ID 与入库时间保持不变。</p>
            <label className="vault-replace-toggle">
              <input
                type="checkbox"
                checked={replaceContent}
                onChange={(e) => setReplaceContent(e.target.checked)}
              />
              替换凭据内容（不勾选则保留原内容和附件）
            </label>
          </>
        )}
        <p className="vault-panel-note">
          保存一段私密文本，或添加文件与图片附件。
        </p>
        <label>
          标题
          <input
            name="title"
            value={title}
            placeholder="例如：开发环境 API 密钥"
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          描述
          <textarea
            value={description}
            placeholder="补充用途、账户或其他说明（可选）"
            rows={3}
            maxLength={10000}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label>
          凭据文本
          <textarea
            value={content}
            disabled={!!editing && !replaceContent}
            placeholder="在此粘贴需要加密保存的内容"
            rows={5}
            onChange={(e) => setContent(e.target.value)}
          />
        </label>
        <label>
          或选择文件 / 图片
          <input
            key={file?.name ?? 'empty'}
            type="file"
            onChange={(e) => setFile(e.target.files?.[0])}
          />
        </label>
        <label>
          有效期至（默认永久）
          <input
            type="datetime-local"
            value={expires}
            onChange={(e) => setExpires(e.target.value)}
          />
        </label>
        <button
          className="vault-primary vault-save"
          disabled={!title}
          type="submit"
        >
          {editing ? '保存更新' : '加密入库'}
        </button>
        {editing && (
          <button type="button" onClick={cancelEdit}>
            取消编辑
          </button>
        )}
      </fieldset>
    </form>
  );

  return (
    <section className="vault-workspace">
      <header className="vault-header">
        <div className="vault-heading-row">
          <span className="vault-emblem" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
            </svg>
          </span>
          <div>
            <span className="vault-eyebrow">安全工具 · 本地加密存储</span>
            <h1>凭据保存</h1>
          </div>
          <span className={`vault-state ${token ? 'is-unlocked' : ''}`}>
            <span aria-hidden="true" />
            {token ? '已解锁' : '凭据库已锁定'}
          </span>
        </div>
        <p>
          所有内容加密保存。主密码不可找回；页面解锁有效 15
          分钟，离开页面即锁定。AI 需独立输入同一主密码，不能继承页面解锁。
        </p>
        <p>
          支持任意文件和图片（下载查看，不执行内嵌内容），不设附件大小、库容量或凭据条数上限；实际容量受设备内存和磁盘资源影响。
        </p>
        <div className="vault-features" aria-label="安全说明">
          <span>全内容加密</span>
          <span>15 分钟自动锁定</span>
          <span>支持文本与附件</span>
        </div>
      </header>
      {initialized === null && (
        <p role="status">{initializationError || '正在检查现有加密凭据库…'}</p>
      )}
      {!token && (
        <form
          className="vault-form"
          onSubmit={(event) => {
            event.preventDefault();
            void run('unlock');
          }}
        >
          <fieldset className="vault-access vault-panel" disabled={busy}>
            <legend>解锁凭据库</legend>
            <p className="vault-panel-note">
              {initialized === null
                ? '库状态尚未确认，已有凭据仍可使用原主密码尝试解锁。'
                : initialized
                  ? '已找到现有加密凭据库。重启后需输入原主密码解锁，已有条目才会显示；重启不会删除数据。'
                  : '当前数据目录未找到凭据库。如果以前保存过凭据，请先检查启动入口和数据目录，不要直接创建新库。首次使用才需要设置密码或恢复。'}
            </p>
            <label>
              统一主密码
              <input
                type="password"
                autoComplete="off"
                placeholder="请输入统一主密码"
                value={password}
                maxLength={1024}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="vault-primary" type="submit">
              解锁
            </button>
            {initialized === false && (
              <details>
                <summary>首次使用：创建或恢复凭据库</summary>
                <p>已有凭据请先使用上方解锁；不要重复创建。</p>
                <button type="button" onClick={() => void run('create')}>
                  创建凭据库（至少 12 位密码）
                </button>
                <label>
                  加密迁移文件
                  <input
                    type="file"
                    onChange={(e) => setBundle(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  disabled={!bundle}
                  onClick={() => void run('restore')}
                >
                  使用原主密码恢复
                </button>
              </details>
            )}
          </fieldset>
        </form>
      )}
      {initialized && !editing && editor}
      <dialog
        ref={editDialog}
        className="vault-edit-dialog"
        aria-label="编辑凭据"
        onCancel={(event) => {
          event.preventDefault();
          if (!busy) cancelEdit();
        }}
        onClose={() => {
          if (editing) cancelEdit();
        }}
      >
        {editing && editor}
        {editing && message && <p role="alert">{message}</p>}
      </dialog>
      {token && (
        <fieldset className="vault-overview vault-panel" disabled={busy}>
          <legend>凭据总览</legend>
          <label className="vault-search">
            检索标题 / 描述
            <input
              type="search"
              value={query}
              placeholder="输入标题或账户，支持中英文子串"
              onChange={(e) => {
                setQuery(e.target.value);
                setOffset(0);
              }}
            />
          </label>
          <p role="status" aria-label="检索状态">
            {searchBusy ? '检索中…' : `共 ${total} 条匹配凭据`}
          </p>
          <button onClick={() => void run('lock')}>锁定</button>
          <button onClick={() => void run('export')}>导出加密迁移文件</button>
          <p>
            起始位置（每页 50 条）
            <input
              aria-label="起始位置"
              type="number"
              min={0}

              step={50}
              value={offset}
              onChange={(e) => setOffset(Number(e.target.value))}
            />
            <button onClick={() => void run('list')}>加载</button>
          </p>
          <button
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - 50))}
          >
            上一页
          </button>
          <button
            disabled={nextOffset === null}
            onClick={() => {
              if (nextOffset !== null) setOffset(nextOffset);
            }}
          >
            下一页
          </button>
          {!items.length && <p>{query ? '没有匹配的凭据' : '暂无凭据'}</p>}
          {items.map((item) => (
            <article key={item.id}>
              <h2>
                {item.expires_at &&
                new Date(item.expires_at).getTime() <= Date.now()
                  ? '❌️ '
                  : ''}
                {item.title}
              </h2>
              <p>{item.description}</p>
              <small>
                ID：{item.id}
                <br />
                入库时间：
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : '-'}
                <br />
                更新时间：
                {item.updated_at
                  ? new Date(item.updated_at).toLocaleString()
                  : '-'}
                <br />
                有效期至：
                {item.expires_at
                  ? new Date(item.expires_at).toLocaleString()
                  : '永久'}
              </small>
              <p>
                <button
                  aria-expanded={selected?.id === item.id}
                  onClick={() => void run('read', item.id)}
                >
                  查看凭据
                </button>
                <button onClick={() => beginEdit(item)}>编辑条目</button>
                <button
                  onClick={() => {
                    if (window.confirm('确认永久删除此凭据？'))
                      void run('delete', item.id);
                  }}
                >
                  删除
                </button>
              </p>
              {selected?.id === item.id && (
                <aside ref={preview} aria-label="凭据内容">
                  <h2>{selected.title}</h2>
                  {selected.kind === 'text' ? (
                    <pre>{selected.content}</pre>
                  ) : (
                    <button onClick={() => saveAttachment(selected)}>
                      导出附件：{selected.filename}
                    </button>
                  )}
                  <button onClick={() => setSelected(undefined)}>
                    关闭详情
                  </button>
                </aside>
              )}
            </article>
          ))}
        </fieldset>
      )}
      <p className="vault-feedback" role="status">
        {busy ? '处理中…' : message}
      </p>
    </section>
  );
}
