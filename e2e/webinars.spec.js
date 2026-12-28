import { test, expect } from '@playwright/test';

test('створення вебінару та позначення його як проведеного', async ({ page }) => {
  const title = 'E2E Тестування Playwright';

  await page.goto('/');
  await page.getByLabel('Назва вебінару').fill(title);
  await page.getByRole('button', { name: 'Додати вебінар' }).click();

  await expect(page.getByRole('status')).toHaveText('Вебінар додано');
  await expect(page.getByText(`${title} — заплановано`, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: `Позначити проведеним ${title}` }).click();

  await expect(page.getByRole('status')).toHaveText('Вебінар позначено як проведений');
  await expect(page.getByText(`${title} — проведено`, { exact: true })).toBeVisible();
});

test('відхилення занадто короткої назви вебінару (4 символи)', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Назва вебінару').fill('Тест');
  await page.getByRole('button', { name: 'Додати вебінар' }).click();

  await expect(page.getByRole('status')).toHaveText(
    'Некоректна назва вебінару (5–100 символів)',
  );
  await expect(page.getByText('Тест — заплановано', { exact: true })).toHaveCount(0);
});

test('відхилення занадто довгої назви вебінару (101 символ)', async ({ page }) => {
  const tooLong = 'а'.repeat(101);

  await page.goto('/');
  await page.getByLabel('Назва вебінару').fill(tooLong);
  await page.getByRole('button', { name: 'Додати вебінар' }).click();

  await expect(page.getByRole('status')).toHaveText(
    'Некоректна назва вебінару (5–100 символів)',
  );
  await expect(page.getByText(`${tooLong} — заплановано`, { exact: true })).toHaveCount(0);
});

test('збереження списку після перезавантаження та безпечний рендеринг XSS-рядка', async ({ page }) => {
  const xssTitle = '<img src=x onerror=alert(1)> Вебінар';

  await page.goto('/');
  await page.getByLabel('Назва вебінару').fill(xssTitle);
  await page.getByRole('button', { name: 'Додати вебінар' }).click();

  await expect(page.getByRole('status')).toHaveText('Вебінар додано');
  await page.reload();

  await expect(page.getByText(`${xssTitle} — заплановано`, { exact: true })).toBeVisible();
  await expect(page.locator('#webinars img')).toHaveCount(0);
});
