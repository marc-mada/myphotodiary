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

// Gallery 3.0 on a computer. Favorites and the light/dark mode belong to the
// account: every journey signs in with a user of its own.

const nav = (page, name) => page.locator('.journal-nav').getByRole('button', { name, exact: true });
const tiles = (page) => page.locator('.journal-tile');
const tile = (page, name) => tiles(page).filter({ has: page.getByRole('button', { name: `Favorites · ${name}` }) });
const folder = (page, name) => page.locator('.journal-folders').getByRole('button', { name });
const current = (page) => page.locator('.crossfade-current .visible-image').last();
const dialog = (page) => page.locator('dialog.journal-dialog');
const shell = (page) => page.locator('.app-shell');

async function signIn(page, user) {
	await page.goto('/');
	await page.getByLabel('Username').fill(user);
	await page.getByLabel('Password').fill(user);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}

/** Signs in with a new user and switches to Gallery 3.0. */
async function open(page, api, user, role = 'WRITER') {
	await api.user(user, role);
	await signIn(page, user);
	await page.getByRole('button', { name: 'Try Gallery 3.0' }).click();
	await expect(shell(page)).toHaveClass(/journal-shell/);
}

/** Folder tiles: year, month written out, sequence. */
async function openSequence(page, year, month, name) {
	for (const label of [year, month, name]) await folder(page, label).click();
	await expect(tiles(page).first()).toBeVisible();
}

async function copiedLink(page) {
	await expect(page.locator('.copy-feedback')).toHaveText('Link copied!');
	return page.evaluate(() => navigator.clipboard.readText());
}

test('switching: classic first, 3.0 and light mode are remembered', async ({ page, api, browser }) => {
	await api.user('g3-switch', 'WRITER');
	await signIn(page, 'g3-switch');
	await expect(shell(page)).not.toHaveClass(/journal-shell/);
	await page.getByRole('button', { name: 'Try Gallery 3.0' }).click();
	const saved = page.waitForResponse((response) => response.url().endsWith('/api/me') && response.request().method() === 'PATCH');
	await expect(shell(page)).toHaveClass(/journal-dark/); // Dark Gallery, the default presentation
	await page.getByRole('button', { name: 'Light mode' }).click();
	expect((await saved).ok()).toBe(true);
	await page.reload();
	await expect(shell(page)).toHaveClass(/journal-shell/);
	await expect(shell(page)).not.toHaveClass(/journal-dark/);

	// Another computer: the mode follows the account, the interface doesn't.
	const other = await (await browser.newContext()).newPage();
	await signIn(other, 'g3-switch');
	await expect(shell(other)).not.toHaveClass(/journal-shell/);
	await other.getByRole('button', { name: 'Try Gallery 3.0' }).click();
	await expect(shell(other)).toHaveClass(/journal-shell/);
	await expect(shell(other)).not.toHaveClass(/journal-dark/);
	await other.context().close();

	await page.getByRole('button', { name: 'Classic gallery' }).click();
	await expect(shell(page)).not.toHaveClass(/journal-shell/);
	await page.reload();
	await expect(shell(page)).not.toHaveClass(/journal-shell/);
});

test('browsing: folder tiles, grid, viewer, filmstrip and path', async ({ page, api }) => {
	const sequence = await api.sequence('G3 browsing', '2021-03-10', 3);
	const names = sequence.images.map((image) => image.name);
	await open(page, api, 'g3-browse');
	await openSequence(page, '2021', 'March', 'G3 browsing');
	await expect(tiles(page)).toHaveCount(3);
	// The current folder is named once, as the end of the path.
	await expect(page.locator('.gallery-main').getByText('G3 browsing', { exact: true })).toHaveCount(1);
	await expect(page.locator('.journal-toolbar strong')).toHaveText('G3 browsing');
	await expect(page.getByRole('heading', { name: 'Photos and videos' })).toBeVisible();
	await expect.poll(() => tiles(page).nth(2).locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(128);

	await tile(page, names[1]).locator('button[title]').first().click();
	await expectPicture(current(page), names[1]);
	await page.keyboard.press('ArrowRight');
	await expectPicture(current(page), names[2]);
	const strip = page.locator('.filmstrip-thumb-wrap');
	await strip.nth(0).click();
	await expectPicture(current(page), names[0]);
	await page.getByRole('button', { name: 'Hide filmstrip' }).click();
	await expect(strip).toHaveCount(0);
	await page.getByRole('button', { name: 'Show filmstrip' }).click();
	await expect(strip).toHaveCount(3);
	await page.getByRole('button', { name: 'Grid', exact: true }).click();
	await expect(tile(page, names[0]).locator('button[aria-current=true]')).toBeFocused();

	const path = page.locator('.journal-toolbar nav');
	await path.getByRole('button', { name: 'March' }).click();
	await expect(folder(page, 'G3 browsing')).toContainText('3 items');
	await path.getByRole('button', { name: 'Root' }).click();
	await expect(folder(page, '2021')).toBeVisible();
});

test('publishing opens the new sequence', async ({ page, api }) => {
	await open(page, api, 'g3-publish');
	await page.getByRole('button', { name: 'Publish pictures' }).click();
	await dialog(page).getByPlaceholder('sequence name').fill('G3 published');
	await dialog(page).locator('input[type=file]').setInputFiles([photoFile(photoName('2022-04-01', 1), 1), photoFile(photoName('2022-04-02', 2), 2)]);
	await expect(dialog(page).getByText('Upload complete', { exact: true })).toHaveCount(2);
	await dialog(page).getByRole('button', { name: 'Close' }).click();
	await expect(page.locator('.journal-toolbar strong')).toHaveText('G3 published');
	const directory = await api.call('GET', '/api/directories/by-path?path=2022/04/G3 published');
	expect(await api.images(directory.id)).toHaveLength(2);
});

test('describing: comments, stars and tags', async ({ page, api }) => {
	const sequence = await api.sequence('G3 describing', '2023-05-10', 1);
	const [image] = sequence.images;
	await open(page, api, 'g3-describe');
	await openSequence(page, '2023', 'May', 'G3 describing');
	await page.getByRole('button', { name: 'Edit sequence' }).click();
	await dialog(page).getByLabel('Sequence comment').fill('A 3.0 sequence');
	await dialog(page).getByRole('button', { name: 'Close' }).click();
	await expect(page.locator('.journal-intro')).toContainText('A 3.0 sequence');

	await tile(page, image.name).locator('button[title]').first().click();
	await page.getByRole('button', { name: 'Edit details' }).click();
	await dialog(page).getByLabel('Picture comment').fill('A 3.0 picture');
	await dialog(page).getByRole('button', { name: 'Rate 3' }).click();
	await dialog(page).getByPlaceholder('new tag name').fill('g3-tag');
	await dialog(page).getByRole('button', { name: 'Add', exact: true }).click();
	await expect(dialog(page).getByLabel('g3-tag')).toBeChecked();
	await page.keyboard.press('Escape');
	await expect(dialog(page)).toHaveCount(0);
	const details = page.locator('.journal-details');
	await expect(details).toContainText('A 3.0 picture');
	await expect(details).toContainText('g3-tag');
	await expect(details.getByRole('img', { name: 'Rate 3' })).toBeVisible();
	expect((await api.images(sequence.id))[0]).toMatchObject({ description: 'A 3.0 picture', rating: 2, attributeNames: ['g3-tag'] });
	expect(await api.directory(sequence.id)).toMatchObject({ description: 'A 3.0 sequence' });
});

test('favorites: hearts are personal, follow the account and can be shared', async ({ page, api, browser }) => {
	const sequence = await api.sequence('G3 favorites', '2024-06-10', 3);
	const names = sequence.images.map((image) => image.name);
	await open(page, api, 'g3-favorites');
	await openSequence(page, '2024', 'June', 'G3 favorites');
	const heart = (view, name) => view.getByRole('button', { name: `Favorites · ${name}` });
	await heart(page, names[0]).click();
	await expect(heart(page, names[0])).toHaveAttribute('aria-pressed', 'true');
	await tile(page, names[2]).locator('button[title]').first().click();
	await heart(page, names[2]).click();
	await expect(heart(page, names[2])).toHaveAttribute('aria-pressed', 'true');

	// The same account on another computer, then somebody else.
	const other = await (await browser.newContext()).newPage();
	await signIn(other, 'g3-favorites');
	await other.getByRole('button', { name: 'Try Gallery 3.0' }).click();
	await nav(other, 'Favorites').click();
	await expect(tiles(other)).toHaveCount(2);
	await other.context().close();
	const stranger = await (await browser.newContext()).newPage();
	await open(stranger, api, 'g3-stranger');
	await nav(stranger, 'Favorites').click();
	await expect(stranger.getByText('Tap the heart on a photo to find it here.')).toBeVisible();
	await stranger.context().close();

	await nav(page, 'Favorites').click();
	await expect(tiles(page)).toHaveCount(2);
	await page.getByRole('button', { name: 'Share my favorites' }).click();
	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(await copiedLink(page));
	await expect(visitor.locator('.filmstrip-thumb-wrap')).toHaveCount(2);
	await expectPicture(current(visitor), /IMG-202406/);
	await visitor.context().close();

	await heart(page, names[0]).click();
	await expect(tiles(page)).toHaveCount(1);
	await tile(page, names[2]).locator('button[title]').first().click();
	await expectPicture(current(page), names[2]);
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Go to this sequence in Gallery').click();
	await expect(page.locator('.journal-toolbar strong')).toHaveText('G3 favorites');
	await expectPicture(current(page), names[2]);
});

test('searching from the header, filtering, sharing the result', async ({ page, api, browser }) => {
	const sequence = await api.sequence('G3 searchable', '2025-07-10', 3);
	await api.updateImage(sequence.images[1].id, { rating: 3 });
	await open(page, api, 'g3-search');
	await page.getByPlaceholder('Search my photos').fill('g3 searchable');
	await page.keyboard.press('Enter');
	const title = page.locator('.journal-results-bar h1');
	await expect(title).toHaveText('3 matches');
	await expect(tiles(page)).toHaveCount(3);
	await page.locator('.search-min-rating').getByRole('button', { name: 'Rate 4' }).click();
	await expect(title).toHaveText('1 match');
	await page.getByRole('button', { name: 'Share results' }).click();
	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(await copiedLink(page));
	await expectPicture(current(visitor), sequence.images[1].name);
	await visitor.context().close();

	await tiles(page).first().locator('button').first().click();
	await expectPicture(current(page), sequence.images[1].name);
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Go to this sequence in Gallery').click();
	await expect(page.locator('.journal-toolbar strong')).toHaveText('G3 searchable');
	await expectPicture(current(page), sequence.images[1].name);
});

test('photo map: filters, a pin, then its picture', async ({ page, api }) => {
	await fakeMapTiles(page);
	const here = await api.sequence('G3 here', '1991-08-10', 2);
	const there = await api.sequence('G3 there', '1992-08-10', 1);
	await api.updateDirectory(here.id, { latitude: 43.7, longitude: 7.25 });
	await api.updateDirectory(there.id, { latitude: -33.9, longitude: 151.2 });
	await open(page, api, 'g3-map');
	await nav(page, 'Map').click();
	await page.getByLabel('Year').selectOption('1991');
	await expect(page.locator('.world-main header')).toContainText('2 photos');
	await expect(page.locator('.world-pin')).toHaveCount(1);
	await page.locator('.world-pin').click();
	const panel = page.locator('.world-panel');
	await expect(panel).toContainText('2 photos');
	await panel.locator('.world-pictures button').last().click();
	await expect(page.locator('.journal-toolbar strong')).toHaveText('G3 here');
	await expectPicture(current(page), here.images[1].name);
});

test('roles: a reader may look and mark favorites, not edit', async ({ page, api }) => {
	const sequence = await api.sequence('G3 open', '1993-09-10', 1);
	const secret = await api.sequence('G3 secret', '1993-10-10', 1);
	await api.user('g3-keeper', 'WRITER', 'g3-secret-group');
	await api.updateDirectory(secret.id, { groupName: 'g3-secret-group' });
	await open(page, api, 'g3-reader', 'READER');
	await expect(nav(page, 'Admin')).toHaveCount(0);
	await openSequence(page, '1993', 'September', 'G3 open');
	await tile(page, sequence.images[0].name).getByRole('button', { name: /^Favorites/ }).click();
	await page.getByRole('button', { name: 'Edit sequence' }).click();
	await dialog(page).getByLabel('Sequence comment').fill('Not allowed');
	await dialog(page).getByLabel('Sequence comment').blur();
	await expect(dialog(page).getByText('Forbidden access')).toBeVisible();
	await dialog(page).getByRole('button', { name: 'Close' }).click();
	expect((await api.directory(sequence.id)).description).toBeNull();

	await page.locator('.journal-toolbar nav').getByRole('button', { name: '1993' }).click();
	await folder(page, 'October').click();
	await folder(page, 'G3 secret').click();
	await expect(page.getByText('Forbidden access')).toBeVisible();
	await expect(tiles(page)).toHaveCount(0);
	await nav(page, 'Favorites').click();
	await expect(tiles(page)).toHaveCount(1);
});

test('administration, and the folding menu of a narrow window', async ({ page, api }) => {
	await open(page, api, 'g3-admin', 'ADMIN');
	await nav(page, 'Admin').click();
	await expect(page.getByRole('row', { name: /g3-admin/ })).toContainText('ADMIN');
	for (const tab of ['Index management', 'Tags', 'Backup', 'Configure']) {
		await page.getByRole('button', { name: tab, exact: true }).click();
	}
	await expect(page.getByText(/^myPhotoDiary version \d/)).toBeVisible();

	await page.setViewportSize({ width: 700, height: 900 });
	await expect(nav(page, 'Gallery')).not.toBeInViewport();
	await page.getByRole('button', { name: 'Menu' }).click();
	await expect(nav(page, 'Gallery')).toBeInViewport();
	await nav(page, 'Gallery').click();
	await expect(nav(page, 'Gallery')).not.toBeInViewport();
	await expect(page.locator('.journal-folders')).toBeVisible();
});
