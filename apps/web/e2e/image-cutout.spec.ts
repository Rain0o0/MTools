import { expect, test } from '@playwright/test';

test('抠图入口常驻，拒绝安装不下载，确认后才发起安装', async ({ page }) => {
  let downloads = 0;
  let installed = false;
  const job = {
    job_id: 'a'.repeat(32),
    tool_id: 'image-editor',
    status: 'succeeded',
    created_at: '2026-12-21T00:00:00Z',
  };

  await page.route('**/operations/cutout/execute', async (route) => {
    const source = route.request().postDataJSON().parameters.artifact_id;
    expect(source).toMatch(/^[a-f0-9]{32}$/);
    if (!installed) {
      await route.fulfill({
        status: 409,
        json: {
          error: {
            code: 'CUTOUT_INSTALL_REQUIRED',
            message: '需要安装抠图组件',
          },
          request_id: 'cutout-test',
        },
      });
      return;
    }
    await route.fulfill({
      status: 202,
      json: { ...job, operation_id: 'cutout', stage: '抠图完成' },
    });
  });
  await page.route(
    '**/operations/cutout-environment/execute',
    async (route) => {
      await route.fulfill({
        json: {
          supported: true,
          installed,
          download_bytes: 32_394_896,
          message: '首次使用需下载抠图组件。',
        },
      });
    },
  );
  await page.route('**/operations/install-cutout/execute', async (route) => {
    expect(route.request().postDataJSON().parameters).toEqual({
      allow_network: true,
    });
    downloads++;
    installed = true;
    await route.fulfill({
      status: 202,
      json: { ...job, operation_id: 'install-cutout', stage: '抠图组件已安装' },
    });
  });

  await page.goto('/tools/image-editor');
  const button = page.getByRole('button', { name: '移除背景', exact: true });
  await expect(button).toBeVisible();
  await expect(button).toBeDisabled();
  await page.getByLabel('选择并上传媒体文件', { exact: true }).setInputFiles({
    name: 'sample.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAIUlEQVR4nGP8z0AaYCJRPcOoBmIAE1GqkMCoBmIAyaEEAEAuAR9UPEsJAAAAAElFTkSuQmCC',
      'base64',
    ),
  });
  await button.click();
  const install = page.getByRole('button', { name: '下载并安装（32.4 MB）' });
  await expect(install).toBeVisible();
  await page.getByRole('button', { name: '暂不安装' }).click();
  expect(downloads).toBe(0);
  await button.click();
  await install.click();
  await expect(page.getByText('抠图组件已安装', { exact: true })).toBeVisible();
  expect(downloads).toBe(1);
  await button.click();
  await expect(page.getByText('抠图完成', { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
