import { expect, test } from '@playwright/test';

test('局域网传输：同意、失败恢复、链接、状态恢复与停止', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let status = 'active';
  let invalid = true;
  const fileId = '1'.repeat(32);
  const transferId = '2'.repeat(32);
  const snapshot = () => ({
    transfer_id: transferId,
    name: '中文压缩包.zip',
    size: 15_425_507_759,
    download_url: 'http://192.168.1.2:12345/test-fixture/download',
    peer_ip: '192.168.1.3',
    expires_at: '2026-11-20T23:59:00+00:00',
    status,
    bytes_sent: 1024,
    active_downloads: 0,
  });
  await page.route('**/api/v1/tools/lan-transfer/files', async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      path: 'D:\\中文压缩包.zip',
      shared_with_ai: false,
    });
    if (invalid) {
      await route.fulfill({
        status: 422,
        json: {
          error: {
            code: 'SOURCE_MISSING',
            message: '无法读取所选文件',
            details: [],
          },
          request_id: 'fixture',
        },
      });
    } else {
      await route.fulfill({
        status: 201,
        json: {
          file_id: fileId,
          name: '中文压缩包.zip',
          size: 15_425_507_759,
          shared_with_ai: false,
        },
      });
    }
  });
  await page.route(
    '**/api/v1/tools/lan-transfer/operations/*/execute',
    async (route) => {
      const action = route.request().url().split('/').at(-2);
      if (action === 'start') {
        expect(route.request().postDataJSON()).toMatchObject({
          contract_version: 1,
          parameters: {
            file_id: fileId,
            bind_ip: '192.168.1.2',
            peer_ip: '192.168.1.3',
            allow_unencrypted: true,
            ttl_minutes: 30,
          },
        });
      }
      if (action === 'stop') status = 'stopped';
      await route.fulfill({ json: snapshot() });
    },
  );
  await page.goto('/tools/lan-transfer');
  await expect(
    page.getByRole('heading', { name: '局域网传文件', exact: true }),
  ).toBeVisible();
  const open = page.getByRole('button', { name: '开放局域网下载' });
  await expect(open).toBeDisabled();
  await page.getByLabel('本机文件完整路径').fill('D:\\中文压缩包.zip');
  await page.getByLabel('本机局域网 IPv4').fill('192.168.1.2');
  await page.getByLabel('接收设备 IPv4').fill('192.168.1.3');
  await page.getByLabel('仅在可信局域网使用', { exact: false }).check();
  await open.click();
  await expect(page.getByRole('alert')).toContainText('无法读取');
  await expect(page.getByLabel('本机文件完整路径')).toHaveValue(
    'D:\\中文压缩包.zip',
  );
  invalid = false;
  await open.click();
  await expect(page.getByLabel('接收端下载链接')).toHaveValue(
    snapshot().download_url,
  );
  await expect(open).toBeDisabled();
  await page.reload();
  await expect(page.getByLabel('接收端下载链接')).toHaveValue(
    snapshot().download_url,
  );
  await page.getByRole('button', { name: '停止分享' }).click();
  await expect(
    page.getByRole('heading', { name: '已停止', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('局域网传输：常用、紧凑与窄屏布局', async ({ page }) => {
  await page.goto('/tools/lan-transfer');
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 900, height: 600 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await expect(page.getByLabel('本机文件完整路径')).toBeVisible();
    await page.screenshot({
      path: `../../.dev-docs/assets/lan-transfer/2026-11-20-${viewport.width}.png`,
      fullPage: true,
    });

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  }
});
