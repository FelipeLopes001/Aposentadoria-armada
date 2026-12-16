import { expect, test } from '@playwright/test';

test('farm perimeter blocks the player except at the gate opening', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const canvas = page.locator('canvas');
  const startY = Number(await canvas.getAttribute('data-player-y'));
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(2600);
  await page.keyboard.up('ArrowDown');
  const gateY = Number(await canvas.getAttribute('data-player-y'));
  expect(gateY).toBeGreaterThan(startY + 250);
  expect(gateY).toBeLessThan(1152);
});
