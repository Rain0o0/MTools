import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const folder = await mkdtemp(path.join(tmpdir(), 'mtools-auth-package-'));
const executable = path.resolve(
  '../../dist/desktop/v2.1.0/MTools/MToolsAI.exe',
);
const child = spawn(executable, ['serve', '--port', '8787'], {
  windowsHide: true,
  stdio: 'ignore',
  env: {
    ...process.env,
    MTOOLS_DATA_DIR: folder,
    MTOOLS_WEB_DIR: path.resolve(
      '../../dist/desktop/v2.1.0/MTools/_internal/web',
    ),
    MTOOLS_ALLOWED_ORIGINS: '["http://127.0.0.1:8787"]',
  },
});
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      ready = (await fetch('http://127.0.0.1:8787/health/ready')).ok;
    } catch {
      ready = false;
    }
    if (ready) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error('Packaged server not ready');
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  await page.goto('http://127.0.0.1:8787/tools/authenticator');
  await page
    .getByRole('heading', { name: '身份验证器', exact: true })
    .waitFor();
  await page.getByLabel('备注', { exact: true }).fill('成品SVG扫描测试');
  await page
    .getByLabel('二维码图片（最大 512 KiB）')
    .setInputFiles(path.resolve('e2e/fixtures/totp.svg'));
  await page.getByRole('button', { name: '扫描并保存', exact: true }).click();
  const item = page
    .getByRole('listitem')
    .filter({ hasText: '成品SVG扫描测试' });
  await item.waitFor();
  await item.getByRole('button', { name: '获取验证码' }).click();
  await page
    .getByRole('status')
    .filter({ hasText: /验证码：\d{6}/ })
    .waitFor();
  await page.getByLabel('备注', { exact: true }).fill('成品验证完成');
  await item.getByRole('button', { name: '使用上方备注重命名' }).click();
  const renamed = page
    .getByRole('listitem')
    .filter({ hasText: '成品验证完成' });
  await renamed.waitFor();
  await page.screenshot({
    path: '../../.runtime/authenticator-package-ui.png',
    fullPage: true,
  });
  page.once('dialog', (dialog) => void dialog.accept());
  await renamed.getByRole('button', { name: '删除', exact: true }).click();
  await renamed.waitFor({ state: 'detached' });
  console.log('Packaged UI: SVG scan + code + rename + delete passed');
} finally {
  await browser?.close();
  child.kill();
  await new Promise((resolve) => child.once('exit', resolve));
  await rm(folder, { recursive: true, force: true });
}
