import { expect, test } from '@playwright/test';
test('音频创作按模型切换，下载默认关闭', async ({ page }) => {
  await page.goto('/tools/audio-studio');
  await expect(page.getByRole('heading', { name: '音频创作' })).toBeVisible();
  const models = page.getByLabel('创作模型');
  await expect(models.locator('option')).toHaveCount(7);
  await models.selectOption('2');
  await expect(page.getByLabel(/参考音频/)).toBeVisible();
  await models.selectOption('4');
  await expect(page.getByLabel(/时长（秒）/)).toBeVisible();
  await expect(page.getByLabel(/参考音频/)).toHaveCount(0);
  await models.selectOption('6');
  await expect(page.getByLabel(/歌词/)).toBeVisible();
  await expect(page.getByRole('button', { name: '生成 WAV' })).toBeDisabled();
  if (
    await page.locator('summary').filter({ hasText: '内核与模型管理' }).count()
  ) {
    await page.getByText('内核与模型管理', { exact: true }).click();
    await expect(
      page.getByRole('button', { name: /下载所选模型/ }),
    ).toBeDisabled();
  }
});
