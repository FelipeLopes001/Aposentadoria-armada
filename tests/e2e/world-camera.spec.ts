import { expect, test } from '@playwright/test';

test('camera follows the player but never exposes space beyond the world bounds', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(5200);
  await page.keyboard.up('ArrowRight');

  const cameraX = Number(await canvas.getAttribute('data-camera-x'));
  const zoom = Number(await canvas.getAttribute('data-camera-zoom'));
  const cameraY = Number(await canvas.getAttribute('data-camera-y'));
  const visibleWorldWidth = 1280 / zoom;
  const visibleWorldHeight = 720 / zoom;
  expect(cameraX).toBeGreaterThan(0);
  expect(cameraX + visibleWorldWidth).toBeLessThanOrEqual(52 * 32 + 3);
  expect(cameraY).toBeGreaterThanOrEqual(0);
  expect(cameraY + visibleWorldHeight).toBeLessThanOrEqual(36 * 32 + 3);
});
