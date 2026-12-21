import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('扫描切点、跳转预览，只将所选片段加入剪辑', async ({ page }) => {
  const root = mkdtempSync(join(tmpdir(), 'mtools-scenes-'));
  const file = join(root, 'scene-fixture.mp4');
  let sample: Buffer;
  try {
    execFileSync(
      'ffmpeg',
      [
        '-nostdin',
        '-v',
        'error',
        '-f',
        'lavfi',
        '-i',
        'color=black:s=96x64:r=10:d=1[a];color=white:s=96x64:r=10:d=1[b];[a][b]concat=n=2:v=1:a=0',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        file,
      ],
      { windowsHide: true },
    );
    sample = readFileSync(file);
  } finally {
    rmSync(file, { force: true });
    rmdirSync(root);
  }
  await page.goto('/tools/video-editor');
  await page.getByLabel('选择并上传媒体文件', { exact: true }).setInputFiles({
    name: 'scene-fixture.mp4',
    mimeType: 'video/mp4',
    buffer: sample,
  });
  await page.getByRole('button', { name: '检测场景切换', exact: true }).click();
  await expect(
    page.getByText('检测到 1 个切点', { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('片段 1 开始（秒）')).toHaveCount(0);
  const source = page.locator('.media-input video');
  await expect
    .poll(() => source.evaluate((video: HTMLVideoElement) => video.readyState))
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: '预览 1.000–2.000 秒' }).click();
  await expect(source).toHaveJSProperty('currentTime', 1);
  await page.getByRole('button', { name: '忽略 1.000 秒切点' }).click();
  await expect(
    page.getByRole('button', { name: '加入剪辑 0.000–2.000 秒' }),
  ).toBeVisible();
  await page.getByRole('button', { name: '恢复已忽略的切点' }).click();
  await page.getByRole('button', { name: '加入剪辑 1.000–2.000 秒' }).click();
  await expect(page.getByLabel('片段 1 开始（秒）')).toHaveValue('1');
  await expect(page.getByLabel('片段 1 结束（秒）')).toHaveValue('2');
  await expect(page.getByLabel('片段 2 开始（秒）')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 800 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
