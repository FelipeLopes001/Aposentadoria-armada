import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('boots the playable world with the approved protagonist and nine-slot quickbar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('data-environment-assets', '14');
  await expect(page.locator('.game-toolbar')).toBeVisible();
  await expect(page.locator('.tool-slot')).toHaveCount(9);
  await expect(canvas).toHaveAttribute('data-world-day', '1');
  await expect(canvas).toHaveAttribute('data-world-season', 'spring');
  await expect(canvas).toHaveAttribute('data-world-time', '07:00');
  await expect(canvas).toHaveAttribute('data-money', '250');
  await expect(page.getByTestId('inventory-panel')).toBeHidden();
  await mkdir('test-results', { recursive: true });
  await page.screenshot({ path: 'test-results/world-scene-desktop.png', fullPage: true });
});

test('moves with keyboard, selects existing tools and opens inventory with real state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-player-x', /.+/);
  const initialX = Number(await canvas.getAttribute('data-player-x'));
  await page.keyboard.down('ArrowRight');
  await expect(canvas).toHaveAttribute('data-player-animation', 'player-walk-e');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.keyboard.down('ArrowRight');
  await expect(canvas).toHaveAttribute('data-player-animation', 'player-walk-ne');
  await page.keyboard.up('ArrowUp');
  await page.keyboard.up('ArrowRight');
  await expect(canvas).toHaveAttribute('data-player-animation', 'player-idle-e');
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(initialX);

  await page.keyboard.press('2');
  await expect(page.locator('[data-tool="hoe"]')).toHaveClass(/active/);
  await page.locator('[data-tool="axe"]').click();
  await page.keyboard.press('i');
  const inventory = page.getByTestId('inventory-panel');
  await expect(inventory).toBeVisible();
  await expect(inventory).toContainText('turnip seed');
  await expect(inventory).toContainText('8');
  const search = inventory.locator('[data-search]');
  await search.fill('turnip');
  await inventory.locator('[data-favorite="turnip_seed"]').click();
  await expect(inventory.locator('[data-favorite="turnip_seed"]')).toHaveText('★');
  await inventory.locator('[data-category]').selectOption('seeds');
  await expect(inventory).toContainText('turnip seed');
  await inventory.locator('[data-category]').selectOption('produce');
  await expect(inventory).toContainText('Nenhum item corresponde');
  await inventory.locator('[data-category]').selectOption('all');
  await search.focus();
  await page.keyboard.press('i');
  await expect(inventory).toBeVisible();
  await expect(search).toHaveValue('turnip');
  await page.keyboard.press('2');
  await expect(page.locator('[data-tool="axe"]')).toHaveClass(/active/);
  await expect(page.locator('[data-tool="hoe"]')).not.toHaveClass(/active/);
  const lockedX = Number(await canvas.getAttribute('data-player-x'));
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(250);
  await page.keyboard.up('ArrowRight');
  expect(Number(await canvas.getAttribute('data-player-x'))).toBeCloseTo(lockedX, 0);
  await page.getByRole('button', { name: 'Fechar inventário' }).click();
  await expect(inventory).toBeHidden();
  await page.keyboard.press('i');
  await expect(inventory).toBeVisible();
  await expect(inventory.locator('[data-favorite="turnip_seed"]')).toHaveText('★');
  await page.getByRole('button', { name: 'Fechar inventário' }).click();
});

test('supports portrait and landscape layouts without clipping primary UI', async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  await page.goto('/');
  const toolbar = page.locator('.game-toolbar');
  await expect(toolbar).toBeVisible();
  const canvas = page.locator('canvas');
  const initialY = Number(await canvas.getAttribute('data-player-y'));
  await page.touchscreen.tap(190, 600);
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-y'))).toBeGreaterThan(initialY + 20);
  const portrait = await toolbar.boundingBox();
  expect(portrait).not.toBeNull();
  expect(portrait!.x).toBeGreaterThanOrEqual(0);
  expect(portrait!.x + portrait!.width).toBeLessThanOrEqual(390);
  expect(portrait!.y).toBeGreaterThanOrEqual(128);

  await page.setViewportSize({ width: 844, height: 390 });
  const landscape = await toolbar.boundingBox();
  expect(landscape).not.toBeNull();
  expect(landscape!.x).toBeGreaterThanOrEqual(0);
  expect(landscape!.x + landscape!.width).toBeLessThanOrEqual(844);
  expect(landscape!.y).toBeGreaterThanOrEqual(128);
  await context.close();
});


test('persists the selected quickbar tool through SaveService and restores it on reload', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  const initialX = Number(await canvas.getAttribute('data-player-x'));
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(100);
  const movedX = Number(await canvas.getAttribute('data-player-x'));
  expect(movedX).toBeGreaterThan(initialX + 20);
  await page.locator('[data-tool="axe"]').click();
  await expect(page.locator('[data-tool="axe"]')).toHaveClass(/active/);
  await expect.poll(async () => canvas.getAttribute('data-save-status')).toContain('Salvo às');
  await page.reload();
  await expect(page.locator('.game-toolbar')).toBeVisible();
  await expect(page.locator('[data-tool="axe"]')).toHaveClass(/active/);
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(initialX + 20);
});
