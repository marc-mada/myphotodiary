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

import { expect, expectPicture, photoFile, photoName, test } from './fixtures.js';

// The classic interface on a phone. The operating system's share sheet can't
// be driven from here: navigator.share is replaced by a recorder.

const current = (page) => page.locator('.mobile-zoom-layer .mobile-visible-image').last();
const footer = (page) => page.locator('.mobile-home-footer');
const header = (page) => page.locator('.mobile-home-header');
const panel = (page) => page.locator('.mobile-side-panel');
const mosaicThumbs = (page) => page.locator('.mobile-mosaic-thumb');

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'share', { configurable: true, value: async (data) => { window.sharedLink = data.url; } });
	});
});

async function signIn(page, user = 'admin') {
	await page.goto('/');
	await page.getByLabel('User').fill(user);
	await page.getByLabel('Password').fill(user);
	await page.getByRole('button', { name: 'Submit' }).tap();
	await expect(footer(page)).toBeVisible();
}

async function openSequence(page, path) {
	await footer(page).getByRole('button', { name: 'Go' }).tap();
	for (const name of path.split('/')) {
		await panel(page).getByRole('button', { name, exact: true }).tap();
	}
	await expect(current(page)).toBeVisible();
	await closePanel(page);
}

async function menu(page, entry) {
	await header(page).getByRole('button', { name: 'Menu' }).tap();
	await panel(page).getByRole('button', { name: entry }).tap();
}

const sessions = new WeakMap();

/** Real touch events: `points` is a list of finger positions over time. */
async function touch(page, points) {
	// One session per page: closing it cancels a gesture still being handled.
	if (!sessions.has(page)) sessions.set(page, await page.context().newCDPSession(page));
	const client = sessions.get(page);
	const send = (type, fingers) => client.send('Input.dispatchTouchEvent', { type, touchPoints: fingers.map(([x, y], id) => ({ x, y, id })) });
	await send('touchStart', points[0]);
	for (const fingers of points.slice(1)) await send('touchMove', fingers);
	await send('touchEnd', []);
}

async function swipe(page, dx) {
	// Near the right edge: still on the picture when a side panel covers the rest.
	const from = dx < 0 ? 390 : 390 - dx;
	await touch(page, [[[from, 420]], [[from + dx / 2, 420]], [[from + dx, 420]]]);
}

/** A double tap on the part of the picture still showing. */
async function closePanel(page) {
	await touch(page, [[[380, 420]]]);
	await touch(page, [[[380, 420]]]);
	await expect(panel(page).first()).not.toBeInViewport();
	await expect(footer(page).getByRole('button', { name: 'Go' })).toBeInViewport({ ratio: 1 });
}

/** Two fingers moving from one distance to another. */
async function pinch(page, from, to) {
	const at = (distance) => [[206 - distance / 2, 420], [206 + distance / 2, 420]];
	await touch(page, [at(from), at((from + to) / 2), at(to)]);
}

const sharedLink = async (page) => {
	await expect.poll(() => page.evaluate(() => window.sharedLink)).toBeTruthy();
	return page.evaluate(() => window.sharedLink);
};

test('signing in and out', async ({ page }) => {
	await page.goto('/');
	await page.getByLabel('User').fill('admin');
	await page.getByLabel('Password').fill('wrong');
	await page.getByRole('button', { name: 'Submit' }).tap();
	await expect(page.locator('.form-error')).toBeVisible();
	await signIn(page);
	await header(page).getByRole('button', { name: 'Quit' }).tap();
	await expect(page.getByLabel('User')).toBeVisible();
});

test('browsing: Go panel, swipes and mosaic', async ({ page, api }) => {
	const sequence = await api.sequence('Phone browsing', '2011-03-10', 3);
	const names = sequence.images.map((image) => image.name);
	await signIn(page);
	await openSequence(page, sequence.path);
	await expectPicture(current(page), names[0]);
	await swipe(page, -150);
	await expectPicture(current(page), names[1]);
	await swipe(page, 150);
	await expectPicture(current(page), names[0]);

	await pinch(page, 240, 80);
	await expect(mosaicThumbs(page)).toHaveCount(3);
	await mosaicThumbs(page).nth(2).tap();
	await expect(mosaicThumbs(page).nth(2)).toHaveClass(/mobile-mosaic-thumb-current/);
	await pinch(page, 80, 240);
	await expectPicture(current(page), names[2]);
});

test('a swipe begun while the picture is still loading is not lost', async ({ page, api }) => {
	const sequence = await api.sequence('Phone slow', '2019-11-10', 2);
	let arrived;
	const release = new Promise((resolve) => { arrived = resolve; });
	await page.route(`**/api/images/${sequence.images[0].id}/web*`, async (route) => {
		await release;
		await route.continue();
	});
	await signIn(page);
	await openSequence(page, sequence.path);
	await expect(page.locator('.progressive-image')).toBeVisible();
	const client = await page.context().newCDPSession(page);
	const send = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
	await send('touchStart', [{ x: 390, y: 420 }]);
	await send('touchMove', [{ x: 340, y: 420 }]);
	arrived();
	await expectPicture(current(page), sequence.images[0].name);
	await send('touchMove', [{ x: 240, y: 420 }]);
	await send('touchEnd', []);
	await expectPicture(current(page), sequence.images[1].name);
});

test('zooming enlarges the picture, not the page', async ({ page, api }) => {
	const sequence = await api.sequence('Phone zoom', '2012-04-10', 2);
	await signIn(page);
	await openSequence(page, sequence.path);
	await expectPicture(current(page), sequence.images[0].name);
	await pinch(page, 80, 240);
	await expect(page.locator('.mobile-photoframe')).toHaveClass(/zoomed/);
	expect(await page.evaluate(() => window.visualViewport.scale)).toBe(1);
	await expect(header(page)).toBeInViewport({ ratio: 1 });
	await pinch(page, 240, 80);
	await expect(page.locator('.mobile-photoframe')).not.toHaveClass(/zoomed/);
	await swipe(page, -150);
	await expectPicture(current(page), sequence.images[1].name);
});

test('publishing from the phone', async ({ page, api }) => {
	const name = photoName('2013-05-10', 1);
	await signIn(page);
	const publish = async (files) => {
		await menu(page, 'Publish');
		await page.getByPlaceholder('sequence name').fill('Phone published');
		await page.locator('input[type=file]').setInputFiles(files);
		await page.getByRole('button', { name: 'Upload' }).tap();
	};
	await publish([photoFile(name, 1), photoFile(photoName('2013-05-11', 2), 2)]);
	await expectPicture(current(page), name);
	const directory = await api.call('GET', '/api/directories/by-path?path=2013/05/Phone published');
	expect(await api.images(directory.id)).toHaveLength(2);

	// One file already there: it alone is refused, the other one is published.
	await publish([photoFile(name, 3), photoFile(photoName('2013-05-12', 3), 3)]);
	await expect(page.locator('.mobile-import-error')).toContainText('1 file could not be published');
	expect(await api.images(directory.id)).toHaveLength(3);
});

test('describing: picture and sequence comments, stars', async ({ page, api }) => {
	const sequence = await api.sequence('Phone describing', '2014-06-10', 1);
	await signIn(page);
	await openSequence(page, sequence.path);
	const postit = page.locator('.postit');
	const comment = footer(page).getByRole('button', { name: 'Comment' });
	await comment.tap();
	await postit.getByTitle('Click to describe this picture…').tap();
	await page.getByLabel('Picture comment').fill('Taken from the phone');
	await page.getByRole('button', { name: 'Rate 2' }).tap();
	await page.getByRole('button', { name: 'Save' }).tap();
	await expect(postit).toContainText('Taken from the phone');
	await postit.getByTitle('Click to describe this sequence…').tap();
	await page.getByLabel('Sequence comment').fill('A phone sequence');
	await page.getByRole('button', { name: 'Save' }).tap();
	await expect(postit).toContainText('A phone sequence');
	expect((await api.images(sequence.id))[0]).toMatchObject({ description: 'Taken from the phone', rating: 1 });
	expect(await api.directory(sequence.id)).toMatchObject({ description: 'A phone sequence' });
});

test('rating in the mosaic, then sharing the starred pictures', async ({ page, api, browser }) => {
	const sequence = await api.sequence('Phone stars', '2015-07-10', 3);
	await signIn(page);
	await openSequence(page, sequence.path);
	await footer(page).getByRole('button', { name: 'Share' }).tap();
	const starred = page.getByRole('button', { name: 'Share starred pictures' });
	await expect(starred).toBeDisabled();
	await page.getByRole('button', { name: 'Close' }).tap();

	await pinch(page, 240, 80);
	await mosaicThumbs(page).nth(1).getByRole('button', { name: 'Rate this picture' }).tap();
	await page.locator('.mobile-rating-popup').getByRole('button', { name: 'Rate 4' }).tap();
	await expect(page.locator('.mobile-rating-popup')).toBeHidden();
	await expect(page.locator('.mobile-mosaic-star-empty')).toHaveCount(2);

	await footer(page).getByRole('button', { name: 'Share' }).tap();
	await starred.tap();
	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(await sharedLink(page));
	await expectPicture(current(visitor), sequence.images[1].name);
	await swipe(visitor, -150); // the only one: there is nothing after it
	await swipe(visitor, 150);
	await expectPicture(current(visitor), sequence.images[1].name);
	await visitor.context().close();
});

test('sharing a sequence with another phone', async ({ page, api, browser }) => {
	const sequence = await api.sequence('Phone shared', '2016-08-10', 2);
	await signIn(page);
	await openSequence(page, sequence.path);
	await footer(page).getByRole('button', { name: 'Share' }).tap();
	await page.getByRole('button', { name: 'Share current sequence' }).tap();
	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(await sharedLink(page));
	await expectPicture(current(visitor), sequence.images[0].name);
	await swipe(visitor, -150);
	await expectPicture(current(visitor), sequence.images[1].name);
	await visitor.context().close();
});

test('searching, then Go opens the sequence on the same picture', async ({ page, api }) => {
	const sequence = await api.sequence('Phone search', '2017-09-10', 3);
	await signIn(page);
	await menu(page, 'Search');
	const search = page.locator('.mobile-page-content').getByRole('button', { name: 'Search' });
	await search.tap();
	await expect(page.getByText('Fill in search criteria')).toBeVisible();
	await page.getByLabel('Text').fill('phone search');
	await page.getByLabel('Since').fill('2017-09-11');
	await search.tap();
	await expectPicture(current(page), sequence.images[1].name);
	await swipe(page, -150);
	await expectPicture(current(page), sequence.images[2].name);
	await footer(page).getByRole('button', { name: 'Go' }).tap();
	await expect(panel(page).locator('.mobile-panel-current-path')).toHaveText('2017/09/Phone search/...');
	await expectPicture(current(page), sequence.images[2].name);
});

test('roles: a reader is refused in the Go panel and when commenting', async ({ page, api }) => {
	const open = await api.sequence('Phone open', '2018-10-10', 1);
	const secret = await api.sequence('Phone secret', '2018-10-10', 1);
	await api.user('phone-keeper', 'WRITER', 'phone-secret-group');
	await api.updateDirectory(secret.id, { groupName: 'phone-secret-group' });
	await api.user('phone-reader', 'READER');
	await signIn(page, 'phone-reader');
	await footer(page).getByRole('button', { name: 'Go' }).tap();
	for (const name of ['2018', '10', 'Phone secret']) await panel(page).getByRole('button', { name, exact: true }).tap();
	await expect(panel(page).getByText('Forbidden access')).toBeVisible();
	await panel(page).getByRole('button', { name: 'Phone open', exact: true }).tap();
	await expectPicture(current(page), open.images[0].name);
	await closePanel(page);
	await footer(page).getByRole('button', { name: 'Comment' }).tap();
	await page.locator('.postit').getByTitle('Click to describe this picture…').tap();
	await page.getByLabel('Picture comment').fill('Not allowed');
	await page.getByRole('button', { name: 'Save' }).tap();
	await page.getByRole('button', { name: 'Home' }).tap();
	expect((await api.images(open.id))[0].description).toBeNull();
});
