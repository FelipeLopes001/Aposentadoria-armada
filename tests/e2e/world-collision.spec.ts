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


test('solid east fence prevents crossing the farm perimeter', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const canvas = page.locator('canvas');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(5200);
  await page.keyboard.up('ArrowRight');
  const x = Number(await canvas.getAttribute('data-player-x'));
  expect(x).toBeLessThan(1520);
});
