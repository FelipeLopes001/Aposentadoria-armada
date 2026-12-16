import { expect, test } from '@playwright/test';

test('boots the foundation, accepts input and persists a test snapshot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?scene=foundation');
  const hud = page.getByTestId('foundation-hud');

  await expect(hud).toBeVisible();
  await expect(page.getByText('Etapa 0 · Fundação técnica')).toBeVisible();

  await expect(hud).toHaveAttribute('data-player-x', /.+/);
  const initialX = Number(await hud.getAttribute('data-player-x'));
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowRight');
  await expect.poll(async () => Number(await hud.getAttribute('data-player-x'))).toBeGreaterThan(initialX);

  await page.keyboard.press('2');
  await expect(hud).toHaveAttribute('data-selected-tool', '2');

  await page.getByRole('button', { name: 'Interagir (E)' }).click();
  await expect(page.locator('#foundation-status')).toContainText('Aproxime-se');

  await page.getByRole('button', { name: 'Salvar teste' }).click();
  await expect(page.locator('#foundation-status')).toContainText('Salvamento de teste concluído');

  await page.reload();
  await page.getByRole('button', { name: 'Carregar teste' }).click();
  await expect(page.locator('#foundation-status')).toContainText('Salvamento de teste carregado');
});

test('supports the mobile viewport and touch movement', async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  await page.goto('/?scene=foundation');

  const hud = page.getByTestId('foundation-hud');
  await expect(hud).toBeVisible();
  const bounds = await hud.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);

  await expect(hud).toHaveAttribute('data-player-y', /.+/);
  const initialY = Number(await hud.getAttribute('data-player-y'));
  await page.touchscreen.tap(190, 550);
  await expect.poll(async () => Number(await hud.getAttribute('data-player-y'))).toBeGreaterThan(initialY);

  await page.setViewportSize({ width: 844, height: 390 });
  const landscapeBounds = await hud.boundingBox();
  expect(landscapeBounds).not.toBeNull();
  expect(landscapeBounds!.x + landscapeBounds!.width).toBeLessThanOrEqual(844);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(hud).toBeVisible();
  await page.getByRole('button', { name: 'Selecionar ferramenta 3' }).click();
  await expect(hud).toHaveAttribute('data-selected-tool', '3');
  await context.close();
});

test('blocks movement against static obstacles and handles the E interaction key', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?scene=foundation');
  const hud = page.getByTestId('foundation-hud');
  await expect(hud).toBeVisible();

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1000);
  await page.keyboard.up('ArrowRight');

  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(1000);
  await page.keyboard.up('ArrowDown');

  const playerY = Number(await hud.getAttribute('data-player-y'));
  expect(playerY).toBeLessThan(280);

  await page.keyboard.press('e');
  await expect(page.locator('#foundation-status')).toContainText('Aproxime-se');
});
