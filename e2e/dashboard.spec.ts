import { expect, test, type Page } from '@playwright/test';

const cards = (page: Page) => page.getByRole('main').getByRole('article');
const titles = (page: Page) => cards(page).evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-label')));

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(cards(page).first()).toBeVisible();
});

test('search is debounced and returns matching content', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => r.url().includes('q=') && requests.push(r.url()));
  await page.getByRole('searchbox').pressSequentially('compiler', { delay: 50 });
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toHaveAccessibleName('The Last Compiler');
  expect(requests).toHaveLength(3);
  expect(requests.every((url) => url.includes('q=compiler'))).toBe(true);

  await page.getByRole('searchbox').fill('zzzzqq');
  await expect(page.getByText('No results found')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('heading', { name: 'Your feed' })).toBeVisible();
});

test('drag-and-drop reorders cards and survives a reload', async ({ page }) => {
  const before = await titles(page);
  const handle = (await cards(page).nth(0).getByRole('button', { name: /^Reorder/ }).boundingBox())!;
  const target = (await cards(page).nth(2).boundingBox())!;

  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 20 });
  await page.mouse.up();

  const expected = [before[1], before[2], before[0]];
  await expect.poll(async () => (await titles(page)).slice(0, 3)).toEqual(expected);
  // The card must visually settle in its new slot, to the right of the others.
  await expect
    .poll(async () => (await cards(page).nth(2).boundingBox())!.x)
    .toBeGreaterThan((await cards(page).nth(1).boundingBox())!.x);

  await page.reload();
  await expect.poll(async () => (await titles(page)).slice(0, 3)).toEqual(expected);
});

test('cards can be reordered from the keyboard', async ({ page }) => {
  const before = await titles(page);
  const handle = cards(page).first().getByRole('button', { name: /^Reorder/ });
  await handle.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await titles(page))[1]).toBe(before[0]);
  await expect(page.locator(':focus')).toHaveAccessibleName(new RegExp('^Reorder'));
});

test('scrolling loads more content until the end', async ({ page }) => {
  const initial = await cards(page).count();
  await expect(async () => {
    await page.mouse.wheel(0, 5000);
    await expect(page.getByText('You’re all caught up.')).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 20_000 });
  expect(await cards(page).count()).toBeGreaterThan(initial);
});

test('favorites are saved across reloads', async ({ page }) => {
  await cards(page).first().getByRole('button', { name: /to favorites/ }).click();
  const [first] = await titles(page);
  await page.getByRole('link', { name: /Favorites/ }).click();
  await expect(cards(page)).toHaveCount(1);
  await page.reload();
  await expect(cards(page).first()).toHaveAccessibleName(first!);
  await cards(page).first().getByRole('button', { name: /from favorites/ }).click();
  await expect(page.getByText('No favorites yet')).toBeVisible();
});

test('preferences change the feed; theme and language persist', async ({ page }) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Settings' }).click();
  for (const name of ['Science', 'Technology', 'Sports', 'Finance']) {
    await page.getByRole('button', { name, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'My feed' }).click();
  await expect(page.getByRole('article', { name: 'Students spot a variable star in archive images' })).toBeVisible();
  await expect(page.getByRole('article', { name: /chip design/ })).toHaveCount(0);

  await page.getByRole('combobox', { name: 'Language' }).selectOption('hi');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(page.getByRole('heading', { name: 'आपकी फ़ीड' })).toBeVisible();
});

test('mock authentication: sign in, edit profile, sign out', async ({ page, context }) => {
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Your profile' })).toBeVisible();

  const cookie = (await context.cookies()).find((c) => c.name === 'dashboard_session');
  expect(cookie?.httpOnly).toBe(true);

  await page.getByLabel('Name').fill('Asha Rao');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('link', { name: 'Account: Asha Rao' })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Name')).toHaveValue('Asha Rao');

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
});

test('real-time posts arrive and can be revealed', async ({ page }) => {
  const button = page.getByRole('button', { name: /Show new posts/ });
  await expect(button).toBeVisible({ timeout: 15_000 });
  const count = await cards(page).count();
  await button.click();
  await expect(cards(page)).toHaveCount(count + 1);
});

test('an API outage shows an error that can be retried', async ({ page }) => {
  const pattern = /\/api\/(news|recommendations|social)\?/;
  await page.route(pattern, (route) => route.fulfill({ status: 500, body: '{}' }));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'We couldn’t load content' })).toBeVisible();
  await page.unroute(pattern);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(cards(page).first()).toBeVisible();
});

test('the layout works on a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await expect(page.getByRole('navigation')).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Trending' }).click();
  await expect(page.getByRole('heading', { name: 'Trending now' })).toBeVisible();
  await expect(page.getByRole('navigation')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
