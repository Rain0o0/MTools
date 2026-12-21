import { expect, test } from '@playwright/test';

test('桌面媒体工作流可引用大文件，不走上传副本', async ({ context }) => {
  const controls = [
    { route: 'video-concat', kind: 'video', ext: '.mp4' },
    { route: 'speech-transcriber', kind: 'speech', ext: '.wav' },
    { route: 'subtitle-speaker', kind: 'subtitle', ext: '.srt' },
  ];
  for (const control of controls) {
    const page = await context.newPage();
    let uploads = 0;
    const name = `large${control.ext}`;
    const path = `C:\\Media\\${name}`;
    await page.addInitScript(
      ({ type, localPath }) => {
        const desktop = {
          api: {
            select_media_file: async (kind: string) => {
              if (kind !== type) throw new Error('错误的桌面文件选择器');
              return localPath;
            },
          },
        };
        Object.defineProperty(window, 'pywebview', {
          value: desktop,
          configurable: true,
        });
      },
      { type: control.kind, localPath: path },
    );
    await page.route('**/api/v1/capabilities', async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        json: { ...(await response.json()), mode: 'desktop' },
      });
    });
    await page.route('**/api/v1/artifacts/upload**', async (route) => {
      uploads++;
      await route.abort();
    });
    await page.route('**/api/v1/media/local-source', async (route) => {
      expect(route.request().postDataJSON()).toEqual({ path });
      await route.fulfill({
        status: 201,
        json: {
          artifact_id: 'a'.repeat(32),
          name,
          size: 300 * 1024 * 1024,
          media_type:
            control.kind === 'subtitle' ? 'text/x-subrip' : 'video/mp4',
          source_type: 'local',
          available: true,
          info: {
            kind: control.kind === 'speech' ? 'audio' : control.kind,
            duration: 7200,
            has_audio: control.kind !== 'subtitle',
          },
        },
      });
    });
    await page.goto(`/tools/${control.route}`);
    await page
      .getByRole('button', { name: '引用本机原文件（不复制）', exact: true })
      .click();
    await expect(page.locator('.workflow-sources li').first()).toContainText(
      name,
    );
    expect(uploads).toBe(0);
    await page.close();
  }
});
