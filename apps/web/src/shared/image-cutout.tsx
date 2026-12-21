import { useState } from 'react';
import { ApiError, errorText, request } from './api';
import type { Schemas } from './api';

const operation = (id: string) =>
  `/tools/image-editor/operations/${id}/execute`;
const post = (parameters: object) => ({
  method: 'POST',
  body: JSON.stringify({ contract_version: 1, parameters }),
});

export function ImageCutoutPanel({
  artifactId,
  disabled,
  onJob,
}: {
  artifactId?: string;
  disabled: boolean;
  onJob: (job: Schemas['Job']) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [setup, setSetup] = useState<Schemas['CutoutEnvironment']>();
  const [error, setError] = useState('');

  async function run() {
    if (!artifactId) return;
    setBusy(true);
    setError('');
    setSetup(undefined);
    try {
      onJob(
        await request(
          operation('cutout'),
          'Job',
          post({ artifact_id: artifactId }),
        ),
      );
    } catch (value) {
      if (
        value instanceof ApiError &&
        value.code === 'CUTOUT_INSTALL_REQUIRED'
      ) {
        try {
          const state = await request(
            operation('cutout-environment'),
            'CutoutEnvironment',
            post({}),
          );
          setSetup(state);
        } catch (reason) {
          setError(errorText(reason));
        }
      } else {
        setError(errorText(value));
      }
    } finally {
      setBusy(false);
    }
  }

  async function install() {
    setBusy(true);
    setError('');
    try {
      onJob(
        await request(
          operation('install-cutout'),
          'Job',
          post({ allow_network: true }),
        ),
      );
      setSetup(undefined);
    } catch (value) {
      setError(errorText(value));
    } finally {
      setBusy(false);
    }
  }

  const locked = busy || disabled;
  return (
    <section className="video-composition" aria-label="图片抠图">
      <h3>图片抠图</h3>
      <p className="muted">
        用原图直接生成透明 PNG，不应用下方的裁剪或水印设置。图片不会上传。
      </p>
      <button
        type="button"
        disabled={!artifactId || locked}
        onClick={() => void run()}
      >
        移除背景
      </button>
      {setup && (
        <div className="notice">
          <p role="status">
            {setup.installed
              ? '组件已就绪，再点一次移除背景即可。'
              : setup.message}
          </p>
          <div className="media-row">
            {!setup.installed && setup.supported && (
              <button
                type="button"
                disabled={locked}
                onClick={() => void install()}
              >
                下载并安装（{(setup.download_bytes / 1_000_000).toFixed(1)} MB）
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => setSetup(undefined)}
            >
              {setup.installed ? '关闭' : '暂不安装'}
            </button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
    </section>
  );
}
