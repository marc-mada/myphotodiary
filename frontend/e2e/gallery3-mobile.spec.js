/*******************************************************************************
 * Copyright 2014-2026 Marc Lamberton
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 ******************************************************************************/

import { expect, expectPicture, fakeMapTiles, photoFile, photoName, test } from './fixtures.js';
import { pinch, recordSharedLinks, sharedLink, swipe } from './phone.js';

// Gallery 3.0 on a phone; one user per journey, as on the computer.

const current = (page) => page.locator('.mobile-zoom-layer .mobile-visible-image').last();
const header = (page) => page.locator('.mobile-home-header');
const footer = (page) => page.locator('.mobile-home-footer');
const tab = (page, name) => page.locator('.phone-tabs').getByRole('button', { name, exact: true });
const folder = (page, name) => page.locator('.journal-folders').getByRole('button', { name });
const pictures = (page) => page.locator('.phone-picture');
const strip = (page) => page.locator('.phone-filmstrip');

test.beforeEach(({ page }) => recordSharedLinks(page));

async function signIn(page, user) {
	await page.goto('/');
	await page.getByLabel('User').fill(user);
	await page.getByLabel('Password').fill(user);
	await page.getByRole('button', { name: 'Submit' }).tap();
	await expect(header(page)).toBeVisible();
}

async function menu(page, entry) {
	await header(page).getByRole('button', { name: 'Menu' }).tap();
	await page.locator('.mobile-side-panel').getByRole('button', { name: entry }).tap();
}

/** Signs in with a new user and switches to Gallery 3.0. */
async function open(page, api, user, role = 'WRITER') {
	await api.user(user, role);
	await signIn(page, user);
	await menu(page, 'Try Gallery 3.0');
	await expect(page.locator('.phone-tabs')).toBeVisible();
	await expect(page.locator('.mobile-side-panel').first()).not.toBeInViewport();
}

async function openSequence(page, year, month, name) {
	for (const label of [year, month, name]) await folder(page, label).tap();
	await expect(pictures(page).first()).toBeVisible();
}

test('switching to 3.0 and back; dark mode follows the account', async ({ page, api, browser }) => {
	await open(page, api, 'p3-switch');
	const shell = (view) => view.locator('.mobile-v3');
	const wasDark = /journal-dark/.test(await shell(page).getAttribute('class'));
	const saved = page.waitForResponse((response) => response.url().endsWith('/api/me') && response.request().method() === 'PATCH');
	await header(page).getByRole('button', { name: wasDark ? 'Light mode' : 'Dark mode' }).tap();
	expect((await saved).ok()).toBe(true);
	await page.reload();
	await expect(page.locator('.phone-tabs')).toBeVisible();
	expect(/journal-dark/.test(await shell(page).getAttribute('class'))).toBe(!wasDark);

	const other = await (await browser.newContext()).newPage();
	await signIn(other, 'p3-switch');
	await menu(other, 'Try Gallery 3.0');
	await expect(shell(other)).toBeVisible();
	expect(/journal-dark/.test(await shell(other).getAttribute('class'))).toBe(!wasDark);
	await other.context().close();

	await menu(page, 'Classic gallery');
	await expect(footer(page).getByRole('button', { name: 'Go' })).toBeVisible();
	await expect(shell(page)).toHaveCount(0);
});

test('browsing: folders, path, viewer, filmstrip and pinch', async ({ page, api }) => {
	const sequence = await api.sequence('P3 browsing', '1981-03-10', 4);
	const names = sequence.images.map((image) => image.name);
	await open(page, api, 'p3-browse');
	await openSequence(page, '1981', 'March', 'P3 browsing');
	await expect(pictures(page)).toHaveCount(4);
	const path = page.locator('.phone-path');
	await expect(path).toContainText('1981');
	await expect(path.locator('strong')).toHaveText('P3 browsing');

	await pictures(page).nth(1).locator('.phone-open').tap();
	await expectPicture(current(page), names[1]);
	await swipe(page, -150);
	await expectPicture(current(page), names[2]);
	await strip(page).getByRole('button').nth(3).tap();
	await expectPicture(current(page), names[3]);
	await expect(footer(page)).toContainText('4/4');

	// Under the picture in portrait, along its right side in landscape.
	const placed = () => strip(page).evaluate((node) => { const r = node.getBoundingClientRect(); return { left: r.left, wide: r.width > r.height }; });
	expect(await placed()).toMatchObject({ wide: true });
	await page.setViewportSize({ width: 839, height: 412 });
	await expect.poll(async () => (await placed()).wide).toBe(false);
	await expect.poll(async () => (await placed()).left).toBeGreaterThan(700);
	await page.setViewportSize({ width: 412, height: 839 });
	await expect.poll(async () => (await placed()).wide).toBe(true);

	await footer(page).getByRole('button', { name: 'Hide filmstrip' }).tap();
	await expect(strip(page)).toHaveCount(0);
	await pinch(page, 240, 80);
	await expect(pictures(page)).toHaveCount(4);
	await expect(pictures(page).nth(3).locator('.phone-open')).toHaveAttribute('aria-current', 'true');
	await path.getByRole('button', { name: '1981' }).tap();
	await expect(folder(page, 'March')).toBeVisible();
});

test('favorites: hearts, their page and their link', async ({ page, api, browser }) => {
	const sequence = await api.sequence('P3 favorites', '1982-04-10', 3);
	const names = sequence.images.map((image) => image.name);
	await open(page, api, 'p3-favorites');
	await openSequence(page, '1982', 'April', 'P3 favorites');
	await pictures(page).nth(1).locator('.phone-fav').tap();
	await expect(pictures(page).nth(1).locator('.phone-fav')).toHaveAttribute('aria-pressed', 'true');
	await pictures(page).nth(2).locator('.phone-open').tap();
	await header(page).getByRole('button', { name: 'Favorites' }).tap();
	await expect(header(page).getByRole('button', { name: 'Favorites' })).toHaveAttribute('aria-pressed', 'true');

	await page.reload();
	await page.locator('.phone-collections').getByRole('button', { name: 'Favorites' }).tap();
	await expect(pictures(page)).toHaveCount(2);
	await page.locator('.phone-photo-title').getByRole('button', { name: 'Share' }).tap();
	await page.getByRole('button', { name: 'Share my favorites' }).tap();
	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(await sharedLink(page));
	await expect(current(visitor)).toBeVisible();
	const seen = [await current(visitor).getAttribute('alt')];
	await swipe(visitor, -150);
	await expect(current(visitor)).not.toHaveAttribute('alt', seen[0]);
	seen.push(await current(visitor).getAttribute('alt'));
	expect(seen.sort()).toEqual([names[1], names[2]]);
	await visitor.context().close();

	await pictures(page).first().locator('.phone-fav').tap();
	await expect(pictures(page)).toHaveCount(1);
});

test('comments sheet: picture, stars, sequence, unsaved text', async ({ page, api }) => {
	const sequence = await api.sequence('P3 comments', '1983-05-10', 1);
	await open(page, api, 'p3-comments');
	await openSequence(page, '1983', 'May', 'P3 comments');
	await pictures(page).first().locator('.phone-open').tap();
	await footer(page).getByRole('button', { name: 'Comment' }).tap();
	const sheet = page.locator('dialog.phone-comments');
	await sheet.getByLabel('Picture comment').fill('From the sheet');
	await sheet.getByRole('button', { name: 'Rate 2' }).tap();

	const questions = [];
	page.on('dialog', (question) => { questions.push(question.message()); question.dismiss(); });
	await sheet.getByRole('button', { name: 'Close' }).tap();
	expect(questions).toEqual(['Discard unsaved changes?']);
	await expect(sheet.getByLabel('Picture comment')).toHaveValue('From the sheet');
	await sheet.getByRole('button', { name: 'Save' }).tap();
	await expect(sheet).toHaveCount(0);

	await footer(page).getByRole('button', { name: 'Comment' }).tap();
	await sheet.getByRole('button', { name: 'Sequence' }).tap();
	await sheet.getByLabel('Sequence comment').fill('Sheet sequence');
	await sheet.getByRole('button', { name: 'Save' }).tap();
	await expect(sheet).toHaveCount(0);
	expect((await api.images(sequence.id))[0]).toMatchObject({ description: 'From the sheet', rating: 1 });
	expect(await api.directory(sequence.id)).toMatchObject({ description: 'Sheet sequence' });
});

test('stars from the gallery, then sharing the starred pictures', async ({ page, api, browser }) => {
	const sequence = await api.sequence('P3 stars', '1984-06-10', 2);
	await open(page, api, 'p3-stars');
	await openSequence(page, '1984', 'June', 'P3 stars');
	await pictures(page).nth(1).locator('.phone-rate').tap();
	await page.locator('.mobile-rating-popup').getByRole('button', { name: 'Rate 3' }).tap();
	await expect(pictures(page).nth(1).locator('.phone-rate')).toHaveText('★ 3');
	await page.locator('.phone-photo-title').getByRole('button', { name: 'Share' }).tap();
	await page.getByRole('button', { name: 'Share starred pictures' }).tap();
	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(await sharedLink(page));
	await expectPicture(current(visitor), sequence.images[1].name);
	await visitor.context().close();
});

test('publishing: previews, removing a file, cancelling, then sending', async ({ page, api }) => {
	await open(page, api, 'p3-publish');
	await tab(page, 'Publish').tap();
	await page.getByPlaceholder('sequence name').fill('P3 published');
	const queue = page.locator('.phone-queue li');
	const input = page.locator('input[type=file]');
	await input.setInputFiles([photoFile(photoName('1985-07-01', 1), 1), photoFile(photoName('1985-07-02', 2), 2)]);
	await input.setInputFiles([photoFile(photoName('1985-07-03', 3), 3)]);
	await expect(queue).toHaveCount(3);
	await expect.poll(() => queue.first().locator('img').evaluate((img) => img.naturalWidth)).toBe(900);
	await page.getByRole('button', { name: `Remove ${photoName('1985-07-02', 2)} from selection` }).tap();
	await expect(queue).toHaveCount(2);

	// The first attempt never reaches the server: cancelled while it waits.
	await page.route('**/api/import*', () => {}, { times: 1 });
	const upload = page.locator('.mobile-page-content').getByRole('button', { name: /^Upload/ });
	await upload.tap();
	const transfer = page.locator('dialog.phone-transfer');
	await expect(transfer).toContainText('1 of 2');
	await transfer.getByRole('button', { name: 'Cancel' }).tap();
	await expect(transfer).toHaveCount(0);
	await expect(queue).toHaveCount(2);
	await upload.tap();
	await expect(pictures(page)).toHaveCount(2);
	await expect(page.locator('.phone-path strong')).toHaveText('P3 published');
	const directory = await api.call('GET', '/api/directories/by-path?path=1985/07/P3 published');
	expect((await api.images(directory.id)).map((image) => image.name)).toEqual([photoName('1985-07-01', 1), photoName('1985-07-03', 3)]);
});

test('searching, then going to the sequence', async ({ page, api }) => {
	const sequence = await api.sequence('P3 search', '1986-08-10', 3);
	await open(page, api, 'p3-search');
	await tab(page, 'Search').tap();
	await page.getByLabel('Text').fill('p3 search');
	await page.getByLabel('Since').fill('1986-08-11');
	await page.locator('.mobile-page-content').getByRole('button', { name: 'Search', exact: true }).tap();
	await expect(pictures(page)).toHaveCount(2);
	await pictures(page).last().locator('.phone-open').tap();
	await expectPicture(current(page), sequence.images[2].name);
	await footer(page).getByRole('button', { name: 'Go to the sequence' }).tap();
	await expect(page.locator('.phone-path strong')).toHaveText('P3 search');
	await expect(pictures(page)).toHaveCount(3);
	await expect(pictures(page).last().locator('.phone-open')).toHaveAttribute('aria-current', 'true');
});

test('"On this day": pictures of the same date in earlier years', async ({ page, api }) => {
	const [month, day] = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', month: '2-digit', day: '2-digit' }).format().split('/');
	const sequence = await api.sequence('P3 memories', `2000-${month}-${day}`, 1);
	await open(page, api, 'p3-memories');
	await page.locator('.phone-collections').getByRole('button', { name: 'On this day' }).tap();
	const memory = pictures(page).filter({ hasText: '2000' });
	await expect(memory).toHaveCount(1);
	await memory.locator('.phone-open').tap();
	await expectPicture(current(page), sequence.images[0].name);
});

test('photo map: a pin opens its picture', async ({ page, api }) => {
	await fakeMapTiles(page);
	const sequence = await api.sequence('P3 map', '1987-09-10', 1);
	await api.updateDirectory(sequence.id, { latitude: 45, longitude: 5 });
	await open(page, api, 'p3-map');
	await tab(page, 'Map').tap();
	await page.getByRole('button', { name: 'Filters' }).tap();
	await page.getByLabel('Year').selectOption('1987');
	await page.getByRole('button', { name: 'Close ×' }).tap();
	await expect(page.locator('.world-pin')).toHaveCount(1);
	await page.locator('.world-pin').tap();
	await page.locator('.world-pictures button').tap();
	await expectPicture(current(page), sequence.images[0].name);
});

test('roles: a reader is refused, with a message', async ({ page, api }) => {
	const sequence = await api.sequence('P3 open', '1988-10-10', 1);
	const secret = await api.sequence('P3 secret', '1988-10-10', 1);
	await api.user('p3-keeper', 'WRITER', 'p3-secret-group');
	await api.updateDirectory(secret.id, { groupName: 'p3-secret-group' });
	await open(page, api, 'p3-reader', 'READER');
	await folder(page, '1988').tap();
	await folder(page, 'October').tap();
	await folder(page, 'P3 secret').tap();
	await expect(page.getByText('Forbidden access')).toBeVisible();
	await expect(pictures(page)).toHaveCount(0);
	await folder(page, 'P3 open').tap();
	await pictures(page).first().locator('.phone-open').tap();
	await footer(page).getByRole('button', { name: 'Comment' }).tap();
	const sheet = page.locator('dialog.phone-comments');
	await sheet.getByLabel('Picture comment').fill('Not allowed');
	await sheet.getByRole('button', { name: 'Save' }).tap();
	await expect(sheet.getByText('Forbidden access')).toBeVisible();
	expect((await api.images(sequence.id))[0].description).toBeNull();
});
