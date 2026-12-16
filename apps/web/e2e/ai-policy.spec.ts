import { expect, test } from '@playwright/test';

test('AI自主调用说明与任务页不再有审批流程', async ({ page }) => {
  const legacyRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/ai/approvals'))
      legacyRequests.push(request.url());
  });
  await page.goto('/jobs');
  await expect(
    page.getByRole('heading', { name: '任务', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('AI 按明确用户指令直接调用', { exact: false }),
  ).toBeVisible();
  const refreshed = page.waitForResponse(
    (response) => response.url().endsWith('/api/v1/jobs') && response.ok(),
  );
  await page.getByRole('button', { name: '刷新记录', exact: true }).click();
  await refreshed;
  await expect(page.getByRole('button', { name: '批准本次请求' })).toHaveCount(
    0,
  );
  expect(legacyRequests).toEqual([]);
  await page.screenshot({
    path: '../../.dev-docs/assets/ai-interop/2026-11-20-jobs-prompt.png',
    fullPage: true,
  });
  await page.goto('/ai');
  await page.getByText('AI 调用时，数据会怎样处理？', { exact: true }).click();
  await expect(page.getByText('不是安全隔离', { exact: false })).toBeVisible();
  await page.screenshot({
    path: '../../.dev-docs/assets/ai-interop/2026-11-20-policy.png',
    fullPage: true,
  });
});
