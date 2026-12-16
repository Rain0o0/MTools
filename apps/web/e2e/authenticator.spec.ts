import { expect, test } from '@playwright/test';
import path from 'node:path';

test('进入页面自动加载已有账户，刷新后仍保留账户', async ({ page }) => {
  const items = ['测试账户甲', '测试账户乙'].map((remark, index) => ({
    account_id: `fixture-${index}`,
    remark,
    issuer: '',
    digits: 6,
    period: 30,
  }));
  await page.route(
    '**/api/v1/tools/authenticator/operations/manage/execute',
    async (route) => {
      expect(route.request().postDataJSON().parameters.action).toBe('list');
      await route.fulfill({
        json: { items, account_id: '', code: '', remaining: 0, message: '' },
      });
    },
  );
  await page.goto('/tools/authenticator');
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('status')).toHaveText('已加载 2 个账户');
  await page.getByRole('button', { name: '刷新账户列表' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('status')).toHaveText('已加载 2 个账户');
});

test('身份验证器可以导入、生成验证码、修改备注与删除测试账户', async ({
  page,
}) => {
  await page.goto('/tools/authenticator');
  await expect(
    page.getByRole('heading', { name: '身份验证器', exact: true }),
  ).toBeVisible();
  await page.getByText('手动导入 TOTP URI', { exact: true }).click();
  await page.getByLabel('备注', { exact: true }).fill('端到端测试账户');
  await page
    .getByLabel('TOTP URI', { exact: true })
    .fill('otpauth://totp/Fixture?secret=JBSWY3DPEHPK3PXP');
  await page.getByRole('button', { name: '导入账户', exact: true }).click();
  const item = page.getByRole('listitem').filter({ hasText: '端到端测试账户' });
  await expect(item).toBeVisible();
  await item.getByRole('button', { name: '获取验证码' }).click();
  await expect(page.getByRole('status')).toContainText(/验证码：\d{6}/);
  await page.getByLabel('备注', { exact: true }).fill('更新后的测试账户');
  await item.getByRole('button', { name: '使用上方备注重命名' }).click();
  const renamed = page
    .getByRole('listitem')
    .filter({ hasText: '更新后的测试账户' });
  await expect(renamed).toBeVisible();
  await page.screenshot({
    path: '../../.runtime/authenticator-ui.png',
    fullPage: true,
  });
  page.once('dialog', (dialog) => void dialog.accept());
  await renamed.getByRole('button', { name: '删除', exact: true }).click();
  await expect(renamed).not.toBeVisible();
});

test('SVG 文件选择、扫描、保存与删除', async ({ page }) => {
  await page.goto('/tools/authenticator');
  await page.getByLabel('备注', { exact: true }).fill('SVG扫描测试');
  await page
    .getByLabel('二维码图片（最大 512 KiB）')
    .setInputFiles(path.resolve('e2e/fixtures/totp.svg'));
  await page.getByRole('button', { name: '扫描并保存', exact: true }).click();
  const item = page.getByRole('listitem').filter({ hasText: 'SVG扫描测试' });
  await expect(item).toBeVisible();
  for (const width of [1280, 900, 390]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  page.once('dialog', (dialog) => void dialog.accept());
  await item.getByRole('button', { name: '删除', exact: true }).click();
  await expect(item).not.toBeVisible();
});
