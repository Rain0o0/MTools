import { expect, test } from '@playwright/test';

test('凭据库卡片布局适配桌面、窄屏与明暗主题', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await expect(
    page.getByRole('heading', { name: '凭据保存', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.vault-panel-note').first()).not.toContainText(
    '状态尚未确认',
  );
  const setup = page.getByText('首次使用：创建或恢复凭据库', { exact: true });
  if (await setup.isVisible()) {
    await page.getByLabel('统一主密码').fill('fixture-password-12345');
    await setup.click();
    await page
      .getByRole('button', { name: '创建凭据库（至少 12 位密码）' })
      .click();
  }
  for (const theme of ['dark', 'light']) {
    await page.evaluate(
      (value) => (document.documentElement.dataset.theme = value),
      theme,
    );
    for (const width of [1512, 900, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await expect(page.getByLabel('标题', { exact: true })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({
        path: `../../.runtime/vault-layout-${theme}-${width}.png`,
        fullPage: true,
      });
    }
  }
});
