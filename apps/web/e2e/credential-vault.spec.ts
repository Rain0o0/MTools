import { expect, test } from '@playwright/test';

test('凭据库主密码解锁、只写导入、过期标识及加密迁移导出', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await expect(
    page.getByRole('heading', { name: '凭据保存', exact: true }),
  ).toBeVisible();
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  const create = page.getByRole('button', {
    name: '创建凭据库（至少 12 位密码）',
  });
  const setup = page.getByText('首次使用：创建或恢复凭据库', { exact: true });
  await expect(page.locator('.vault-panel-note').first()).not.toContainText(
    '状态尚未确认',
  );
  if (await setup.isVisible()) {
    await setup.click();
    await create.click();
    await expect(
      page.getByRole('button', { name: '解锁', exact: true }),
    ).toBeVisible();
    await page.getByLabel('统一主密码').fill('fixture-password-12345');
  }
  await page.getByRole('button', { name: '解锁', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '锁定', exact: true }),
  ).toBeVisible();
  await page.getByLabel('标题', { exact: true }).fill('测试过期凭据');
  await page
    .getByRole('textbox', { name: '描述', exact: true })
    .fill('测试用户名');
  await page.getByLabel('凭据文本').fill('e2e-secret');
  await page.getByLabel('有效期至（默认永久）').fill('2020-01-01T00:00');
  await page.getByRole('button', { name: '加密入库' }).click();
  const entry = page
    .getByRole('article')
    .filter({ hasText: '测试过期凭据' })
    .last();
  await expect(entry.getByRole('heading')).toHaveText('❌️ 测试过期凭据');
  await entry.getByRole('button', { name: '查看凭据' }).click();
  await expect(page.locator('pre')).toHaveText('e2e-secret');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出加密迁移文件' }).click();
  expect((await downloaded).suggestedFilename()).toBe(
    'credentials.mtools-vault',
  );
  await page.getByRole('button', { name: '锁定', exact: true }).click();
  await expect(page.locator('pre')).toHaveCount(0);
  await expect(page.getByLabel('统一主密码')).toHaveValue('');
  await page.getByLabel('标题', { exact: true }).fill('未解锁导入');
  await page.getByLabel('凭据文本').fill('write-only');
  await page.getByRole('button', { name: '加密入库' }).click();
  await expect(page.getByRole('status')).toHaveText('已加密入库');
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('附件不受旧大小限制且可完整导出', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  await page.getByRole('button', { name: '解锁', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '锁定', exact: true }),
  ).toBeVisible();
  await page.getByLabel('标题', { exact: true }).fill('2 MiB 附件');
  await page.getByLabel('或选择文件 / 图片').setInputFiles({
    name: 'large.bin',
    mimeType: 'application/octet-stream',
    buffer: Buffer.alloc(2 * 1024 * 1024, 0x5a),
  });
  await page.getByRole('button', { name: '加密入库' }).click();
  const entry = page
    .getByRole('article')
    .filter({ hasText: '2 MiB 附件' })
    .last();
  await expect(entry).toBeVisible();
  await entry.getByRole('button', { name: '查看凭据' }).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: '导出附件：large.bin' }).click();
  const downloaded = await downloading;
  const filePath = await downloaded.path();
  expect(filePath).not.toBeNull();
  const { readFile } = await import('node:fs/promises');
  expect(await readFile(filePath!)).toEqual(
    Buffer.alloc(2 * 1024 * 1024, 0x5a),
  );
});

test('解锁后按标题和描述检索并更新单条凭据', async ({ page }) => {
  const suffix = Date.now().toString(36);
  const originalTitle = `编辑检索 ${suffix}`;
  const updatedTitle = `已编辑 ${suffix}`;
  const originalAccount = `unique-${suffix}@example.com`;
  await page.goto('/tools/credential-vault');
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  await page.getByRole('button', { name: '解锁', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '锁定', exact: true }),
  ).toBeVisible();
  await page.getByLabel('标题', { exact: true }).fill(originalTitle);
  await page
    .getByRole('textbox', { name: '描述', exact: true })
    .fill(originalAccount);
  await page.getByLabel('凭据文本').fill('fixture-original-secret');
  await page.getByRole('button', { name: '加密入库' }).click();
  await page.getByLabel('检索标题 / 描述').fill(originalAccount.toUpperCase());
  const entry = page
    .getByRole('article')
    .filter({ hasText: originalTitle })
    .last();
  await expect(entry).toBeVisible();
  const oldId = (await entry.locator('small').innerText()).split('\n')[0];
  await entry.getByRole('button', { name: '编辑条目' }).click();
  await expect(page.getByLabel('凭据文本')).toBeDisabled();
  await page.getByLabel('标题', { exact: true }).fill(updatedTitle);
  await page.getByRole('button', { name: '保存更新' }).click();
  const updated = page
    .getByRole('article')
    .filter({ hasText: updatedTitle })
    .last();
  await expect(updated).toBeVisible();
  expect((await updated.locator('small').innerText()).split('\n')[0]).toBe(
    oldId,
  );
  await updated.getByRole('button', { name: '查看凭据' }).click();
  await expect(page.locator('pre')).toHaveText('fixture-original-secret');
  await updated.getByRole('button', { name: '编辑条目' }).click();
  await page.getByLabel('替换凭据内容（不勾选则保留原内容和附件）').check();
  await page.getByLabel('凭据文本').fill('fixture-new-secret');
  await page
    .getByRole('textbox', { name: '描述', exact: true })
    .fill(`changed-${suffix}@example.com`);
  await page.getByRole('button', { name: '保存更新' }).click();
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.getByLabel('检索标题 / 描述').fill(updatedTitle);
  await expect(updated).toBeVisible();
  await updated.getByRole('button', { name: '查看凭据' }).click();
  await expect(page.locator('pre')).toHaveText('fixture-new-secret');
  await page.getByLabel('检索标题 / 描述').fill('fixture-new-secret');
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.getByRole('button', { name: '锁定', exact: true }).click();
  await expect(page.getByLabel('检索标题 / 描述')).toHaveCount(0);
});

test('重新打开已有库显示原密码解锁入口而非创建入口', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await expect(
    page.getByText('已找到现有加密凭据库。', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: '解锁', exact: true }),
  ).toBeVisible();
  await expect(page.locator('input[type="password"]')).toHaveCount(1);
  await expect(
    page.getByRole('button', { name: '创建凭据库（至少 12 位密码）' }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole('button', { name: '解锁', exact: true }),
  ).toBeVisible();
});

test('库状态查询失败不误导用户创建空库', async ({ page }) => {
  await page.route(
    '**/tools/credential-vault/operations/manage/execute',
    async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'FIXTURE_UNAVAILABLE',
            message: '无法确认现有凭据库，请重试',
          },
          request_id: 'fixture',
        }),
      });
    },
  );
  await page.goto('/tools/credential-vault');
  await expect(
    page.getByText('无法确认现有凭据库，请重试', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: '解锁', exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('统一主密码')).toBeVisible();
  await expect(
    page.getByRole('button', { name: '创建凭据库（至少 12 位密码）' }),
  ).toHaveCount(0);
});

test('状态误报未初始化时仍可用原密码解锁', async ({ page }) => {
  await page.route(
    '**/tools/credential-vault/operations/manage/execute',
    async (route) => {
      const body = route.request().postDataJSON();
      if (body.parameters.action === 'status') {
        await route.fulfill({ json: { initialized: false } });
      } else {
        await route.continue();
      }
    },
  );
  await page.goto('/');
  await page.locator('a[href="/tools/credential-vault"]').first().click();
  await expect(
    page.getByRole('button', { name: '解锁', exact: true }),
  ).toBeVisible();
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  await page.getByRole('button', { name: '解锁', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '锁定', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: '解锁', exact: true }),
  ).toBeVisible();
});

test('易用性 Enter 确认且多行文本保留换行', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  await page.getByLabel('统一主密码').press('Enter');
  await expect(
    page.getByRole('button', { name: '锁定', exact: true }),
  ).toBeVisible();
  const title = `Enter-${Date.now()}`;
  await page.getByLabel('标题', { exact: true }).fill(title);
  await page.getByLabel('凭据文本').fill('first');
  await page.getByLabel('凭据文本').press('Enter');
  await page.getByLabel('凭据文本').press('a');
  await expect(page.getByLabel('凭据文本')).toHaveValue('first\na');
  await page.getByLabel('标题', { exact: true }).press('Enter');
  await expect(page.locator('.vault-feedback')).toHaveText('已加密入库');
  await page.getByLabel('检索标题 / 描述').fill(title);
  await expect(
    page.getByRole('article').filter({ hasText: title }),
  ).toBeVisible();
});

test('易用性 编辑二级窗口支持 Enter 保存和 Escape 取消', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  await page.getByRole('button', { name: '解锁', exact: true }).click();
  await page.getByRole('button', { name: '编辑条目' }).first().click();
  const dialog = page.getByRole('dialog', { name: '编辑凭据' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('标题', { exact: true })).toBeFocused();
  await page.screenshot({ path: '../../.runtime/vault-edit-modal.png' });
  const title = `Modal-${Date.now()}`;
  await dialog.getByLabel('标题', { exact: true }).fill(title);
  await dialog.getByLabel('标题', { exact: true }).press('Enter');
  await expect(dialog).not.toBeVisible();
  const entry = page.getByRole('article').filter({ hasText: title });
  await expect(entry).toBeVisible();
  await entry.getByRole('button', { name: '编辑条目' }).click();
  await dialog.getByLabel('标题', { exact: true }).fill('cancelled-fixture');
  await dialog.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(entry).toBeVisible();
});

test('易用性 查看凭据在当前条目展开并可关闭', async ({ page }) => {
  await page.goto('/tools/credential-vault');
  await page.getByLabel('统一主密码').fill('fixture-password-12345');
  await page.getByRole('button', { name: '解锁', exact: true }).click();
  const title = `Inline-${Date.now()}`;
  await page.getByLabel('标题', { exact: true }).fill(title);
  await page.getByLabel('凭据文本').fill('inline-fixture-secret');
  await page.getByRole('button', { name: '加密入库' }).click();
  await page.getByLabel('检索标题 / 描述').fill(title);
  const entry = page.getByRole('article').filter({ hasText: title });
  await entry.getByRole('button', { name: '查看凭据' }).click();
  await expect(entry.locator('pre')).toHaveText('inline-fixture-secret');
  await expect(entry.locator('pre')).toBeInViewport();
  await page.screenshot({ path: '../../.runtime/vault-inline-preview.png' });
  await entry.getByRole('button', { name: '关闭详情' }).click();
  await expect(entry.locator('pre')).toHaveCount(0);
});
