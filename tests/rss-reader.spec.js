import { test, expect } from '@playwright/test';

test('обязательные тексты и атрибуты на месте', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByLabel('Ссылка RSS')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Добавить' })).toBeVisible();

  // Секции скрыты, пока нет данных
  await expect(page.getByText('Фиды')).toBeHidden();
  await expect(page.getByText('Посты')).toBeHidden();
});

test('пустое поле и невалидный URL показывают правильные ошибки', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Добавить' }).click();
  await expect(page.getByText('Не должно быть пустым')).toBeVisible();

  await page.getByLabel('Ссылка RSS').fill('test');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await expect(page.getByText('Ссылка должна быть валидным URL')).toBeVisible();
});

test('валидный RSS добавляется, появляются секции и посты', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Ссылка RSS').fill('https://lenta.ru/rss/news');
  await page.getByRole('button', { name: 'Добавить' }).click();

  await expect(page.getByText('Фиды')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Посты')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('RSS успешно загружен')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Просмотр' }).first()).toBeVisible();
});

test('дубликат фида не проходит валидацию', async ({ page }) => {
  await page.goto('/');
  const url = 'https://lenta.ru/rss/news';

  await page.getByLabel('Ссылка RSS').fill(url);
  await page.getByRole('button', { name: 'Добавить' }).click();
  await page.getByText('Фиды').waitFor({ timeout: 15000 });

  await page.getByLabel('Ссылка RSS').fill(url);
  await page.getByRole('button', { name: 'Добавить' }).click();
  await expect(page.getByText('RSS уже существует')).toBeVisible();
});

test('модальное окно предпросмотра и атрибут data-seen', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Ссылка RSS').fill('https://lenta.ru/rss/news');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await page.getByRole('button', { name: 'Просмотр' }).first().waitFor({ timeout: 15000 });

  const postItem = page.locator('#posts-list li').first();
  await expect(postItem).toHaveAttribute('data-seen', 'false');

  await postItem.getByRole('button', { name: 'Просмотр' }).click();

  const dialog = page.locator('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-test="modal-body"]')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Закрыть' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Читать полностью' })).toBeVisible();

  await postItem.locator('..').waitFor(); // даём Valtio применить изменение
  await expect(postItem).toHaveAttribute('data-seen', 'true', { timeout: 5000 });
});
