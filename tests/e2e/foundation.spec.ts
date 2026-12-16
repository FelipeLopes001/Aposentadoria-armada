import { expect, test } from '@playwright/test';

test('boots the foundation, accepts input and persists a test snapshot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  const hud = page.getByTestId('foundation-hud');

  await expect(hud).toBeVisible();
  await expect(page.getByText('Etapa 0 · Fundação técnica')).toBeVisible();

  await expect(hud).toHaveAttribute('data-player-x', /\\d/);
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
