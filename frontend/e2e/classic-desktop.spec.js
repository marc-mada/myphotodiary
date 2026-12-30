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

import { expect, expectPicture, photoFile, photoName, test, videoFile } from './fixtures.js';

// The classic interface on a computer.

const current = (page) => page.locator('.crossfade-current .visible-image').last();
const thumbs = (page) => page.locator('.filmstrip-thumb-wrap');
const popup = (page) => page.locator('.gallery-popup');
const treeRow = (page, name) => page.locator('.tree-row').filter({ has: page.getByText(name, { exact: true }) });

async function signIn(page, user = 'admin', password = user) {
	await page.goto('/');
	await page.getByLabel('Username').fill(user);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('button', { name: 'Gallery', exact: true })).toBeVisible();
}

async function openSequence(page, path) {
	const [year, month, name] = path.split('/');
	await treeRow(page, year).click();
	const yearNode = page.locator('.tree-node').filter({ has: page.getByText(year, { exact: true }) }).first();
	await yearNode.locator('.tree-row').filter({ has: page.getByText(month, { exact: true }) }).click();
	await treeRow(page, name).click();
	await expect(thumbs(page).first()).toBeVisible();
}

/** The post-it only shows on hover; its two areas open the two forms. */
async function openPictureForm(page) {
	await page.getByTitle('Click to describe this picture…').click();
	await expect(popup(page)).toBeVisible();
}

async function closePopup(page) {
	await popup(page).getByAltText('Close').click();
	await expect(popup(page)).toBeHidden();
}

async function copiedLink(page) {
	await expect(page.locator('.copy-feedback')).toHaveText('Link copied!');
	return page.evaluate(() => navigator.clipboard.readText());
}

test('signing in: a wrong password is refused, signing out ends the session', async ({ page }) => {
	await page.goto('/');
	await page.getByLabel('Username').fill('admin');
	await page.getByLabel('Password').fill('wrong');
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByText('Invalid username or password.')).toBeVisible();

	await signIn(page);
	await page.reload();
	await expect(page.getByRole('button', { name: 'Gallery', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Sign out' }).click();
	await expect(page.getByLabel('Username')).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('Username')).toBeVisible();
});

test('browsing: tree, filmstrip, arrows and slide show', async ({ page, api }) => {
	const sequence = await api.sequence('Browsing', '2001-03-10', 3);
	const names = sequence.images.map((image) => image.name);
	await signIn(page);
	await openSequence(page, sequence.path);

	await expect(treeRow(page, 'Browsing').locator('.tree-count')).toHaveText('3');
	await expect(thumbs(page)).toHaveCount(3);
	await expectPicture(current(page), names[0]);
	await expectPicture(thumbs(page).nth(2).locator('img'), names[2]);

	await page.keyboard.press('ArrowRight');
	await expectPicture(current(page), names[1]);
	await page.keyboard.press('ArrowLeft');
	await expectPicture(current(page), names[0]);
	await page.locator('#controls-right').click();
	await expectPicture(current(page), names[1]);
	await thumbs(page).nth(0).click();
	await expectPicture(current(page), names[0]);

	await page.locator('.photo-frame').hover();
	await page.getByTitle('Play').click();
	await expect(current(page)).toHaveAttribute('alt', names[1], { timeout: 12_000 });
});

test('publishing: pictures are sorted by date, a second copy is refused', async ({ page, api }) => {
	await signIn(page);
	const publish = async (files) => {
		await page.getByRole('button', { name: 'Publish pictures' }).click();
		await popup(page).getByPlaceholder('sequence name').fill('Published');
		await popup(page).locator('input[type=file]').setInputFiles(files);
	};
	await publish([photoFile(photoName('2002-04-01', 1), 1), photoFile(photoName('2002-04-02', 2), 2)]);
	await expect.poll(async () => (await api.call('GET', '/api/directory-tree?path=2002/04').catch(() => []))[0]?.imageCount).toBe(2);
	await expect(popup(page).getByText('Upload complete', { exact: true })).toHaveCount(2);
	await closePopup(page);
	await expect(treeRow(page, 'Published')).toHaveClass(/tree-row-selected/);
	await expect(thumbs(page)).toHaveCount(2);
	await expectPicture(current(page), photoName('2002-04-01', 1));

	await publish([photoFile(photoName('2002-04-01', 1), 3)]);
	await expect(popup(page).locator('.filepond--file-status-main')).toContainText('already exists');
	await closePopup(page);
	await expect(thumbs(page)).toHaveCount(2);
});

test('describing: comments, stars and tags are kept', async ({ page, api }) => {
	const sequence = await api.sequence('Describing', '2003-05-10', 1);
	await signIn(page);
	await openSequence(page, sequence.path);

	await openPictureForm(page);
	await popup(page).getByLabel('Picture comment').fill('A plain red picture');
	await popup(page).getByRole('button', { name: 'Rate 3' }).click();
	await popup(page).getByPlaceholder('new tag name').fill('describing-tag');
	await popup(page).getByRole('button', { name: 'Add', exact: true }).click();
	await expect(popup(page).locator('.tag-multiselect')).toHaveValues(['describing-tag']);
	await closePopup(page);

	await page.getByTitle('Click to describe this sequence…').click();
	await popup(page).getByLabel('Sequence comment').fill('A day of colours');
	await closePopup(page);

	await page.reload();
	await openSequence(page, sequence.path);
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Show the comments (post-it)').click();
	await expect(page.locator('.postit')).toHaveClass(/visible/);
	await expect(page.locator('.postit')).toContainText('A day of colours');
	await expect(page.locator('.postit')).toContainText('A plain red picture');
	// The star was clicked straight from the comment: two savings in a row.
	const [image] = await api.images(sequence.id);
	expect(image).toMatchObject({ description: 'A plain red picture', rating: 2, attributeNames: ['describing-tag'] });
});

test('editing: a rotation is previewed, cancelled, then saved', async ({ page, api }) => {
	const sequence = await api.sequence('Editing', '2004-06-10', 1);
	await signIn(page);
	await openSequence(page, sequence.path);
	const portrait = (locator) => locator.evaluate((img) => img.naturalHeight > img.naturalWidth);
	await expectPicture(current(page), sequence.images[0].name);
	expect(await portrait(current(page))).toBe(false);

	const editor = page.locator('.image-editor');
	const openEditor = async () => {
		await page.locator('.photo-frame').hover();
		await page.getByTitle('Edit picture (crop, rotate)').click();
	};
	await openEditor();
	await editor.getByRole('button', { name: 'Rotate right' }).click();
	await expect(editor.getByRole('button', { name: 'Save' })).toBeEnabled();
	await editor.getByRole('button', { name: 'Cancel' }).click();
	await expect(editor.getByRole('button', { name: 'Save' })).toBeDisabled();
	await editor.getByRole('button', { name: 'Rotate right' }).click();
	await editor.getByRole('button', { name: 'Save' }).click();
	await expect(editor.getByRole('button', { name: 'Save' })).toBeDisabled();
	await closePopup(page);
	await expect.poll(() => portrait(current(page))).toBe(true);
});

test('organising: renaming a sequence, moving and deleting pictures', async ({ page, api }) => {
	const source = await api.sequence('Organise', '2005-07-10', 3);
	const target = await api.sequence('Target', '2005-08-10', 1);
	await signIn(page);
	await openSequence(page, source.path);

	await page.getByTitle('Click to describe this sequence…').click();
	await popup(page).getByRole('button', { name: 'Rename…' }).click();
	await popup(page).getByLabel('Name', { exact: true }).fill('no/slash');
	await popup(page).getByRole('button', { name: 'Save' }).click();
	await expect(popup(page).locator('.form-error')).toContainText('single name');
	await popup(page).getByLabel('Name', { exact: true }).fill('Organised');
	await popup(page).getByRole('button', { name: 'Save' }).click();
	await expect(treeRow(page, 'Organised')).toHaveClass(/tree-row-selected/);
	await expect(treeRow(page, 'Organise')).toHaveCount(0);
	if (await popup(page).isVisible()) await closePopup(page);

	await expect(thumbs(page)).toHaveCount(3);
	await openPictureForm(page);
	await popup(page).getByRole('button', { name: 'Rename / Move…' }).click();
	const form = popup(page).locator('.image-move-form');
	await form.getByRole('textbox').fill('moved');
	await form.getByRole('button', { name: 'Change…' }).click();
	for (const name of ['2005', '08', 'Target']) {
		await form.locator('.tree-row').filter({ has: page.getByText(name, { exact: true }) }).last().click();
	}
	await form.getByRole('button', { name: 'Rename / Move', exact: true }).click();
	await expect(thumbs(page)).toHaveCount(2);
	expect((await api.images(target.id)).map((image) => image.name).sort()).toContain('moved.jpg');

	page.once('dialog', (dialog) => dialog.accept());
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Delete').click();
	await expect(thumbs(page)).toHaveCount(1);
	await expect(treeRow(page, 'Organised').locator('.tree-count')).toHaveText('1');
	expect(await api.images(source.id)).toHaveLength(1);
});

test('searching: text, stars, dates and type, then back to the sequence', async ({ page, api }) => {
	const sequence = await api.sequence('Searchable', '2006-09-10', 3);
	const [first, second, third] = sequence.images;
	await api.updateImage(second.id, { rating: 3 });
	await api.upload(videoFile('VID-20060920-WA0001.mp4'), 'Searchable');
	await signIn(page);
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	const matches = page.locator('.search-result-count');

	await page.getByLabel('Search text').fill('searchable');
	await expect(matches).toHaveText('4 matches');
	await page.getByLabel('Type').selectOption('IMAGE');
	await expect(matches).toHaveText('3 matches');
	await expectPicture(current(page), third.name); // newest first
	await page.getByLabel('Since').fill('2006-09-01');
	await expectPicture(current(page), first.name); // oldest first once a start date is given
	await page.getByLabel('Till').fill('2006-09-11');
	await expect(matches).toHaveText('2 matches');
	await page.locator('.search-min-rating').getByRole('button', { name: 'Rate 4' }).click();
	await expect(matches).toHaveText('1 match');
	await expectPicture(current(page), second.name);

	await page.locator('.photo-frame').hover();
	await page.getByTitle('Go to this sequence in Gallery').click();
	await expect(treeRow(page, 'Searchable')).toHaveClass(/tree-row-selected/);
	await expectPicture(current(page), second.name);
	await expect(thumbs(page)).toHaveCount(4);
});

test('sharing: picture, sequence and search links open without an account', async ({ page, api, browser }) => {
	const sequence = await api.sequence('Shareable', '2007-10-10', 2);
	const names = sequence.images.map((image) => image.name);
	await signIn(page);
	await openSequence(page, sequence.path);
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Copy a shareable link to this picture').click();
	const pictureLink = await copiedLink(page);
	await expect(page.locator('.copy-feedback')).toBeHidden();
	await page.getByTitle('Copy a shareable link to this sequence').click();
	const sequenceLink = await copiedLink(page);
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await page.getByLabel('Search text').fill('shareable');
	await expectPicture(current(page), names[1]);
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Copy a shareable link to this search result').click();
	const searchLink = await copiedLink(page);

	const visitor = await (await browser.newContext()).newPage();
	await visitor.goto(pictureLink);
	await expectPicture(current(visitor), names[0]);
	await expect(thumbs(visitor)).toHaveCount(0);
	await visitor.goto(sequenceLink);
	await expectPicture(current(visitor), names[0]);
	await expect(thumbs(visitor)).toHaveCount(2);
	await expect(visitor.getByTitle('Delete')).toHaveCount(0);
	await visitor.goto(searchLink);
	await expectPicture(current(visitor), names[1]);
	await visitor.goto(pictureLink.replace(/token=.*/, 'token=forged'));
	await expect(visitor.locator('.form-error')).toBeVisible();
	await expect(visitor.locator('.visible-image')).toHaveCount(0);
	await visitor.context().close();
});

test('video: published from the form, then played', async ({ page }) => {
	await signIn(page);
	await page.getByRole('button', { name: 'Publish pictures' }).click();
	await popup(page).getByPlaceholder('sequence name').fill('Filmed');
	await popup(page).locator('input[type=file]').setInputFiles(videoFile('VID-20080110-WA0001.mp4'));
	await expect(popup(page).getByText('Upload complete', { exact: true })).toBeVisible();
	await closePopup(page);
	const video = page.locator('.crossfade-current video');
	await expect(video).toBeVisible();
	await video.evaluate((element) => { element.muted = true; return element.play(); });
	await expect.poll(() => video.evaluate((element) => element.currentTime)).toBeGreaterThan(0.2);
});

test('roles: a reader can look but not change, and never sees another group', async ({ page, api }) => {
	const open = await api.sequence('Open', '2009-02-10', 1);
	await api.sequence('Secret', '2009-03-10', 1);
	const secret = await api.call('GET', '/api/directories/by-path?path=2009/03/Secret');
	await api.user('keeper', 'WRITER', 'secret-group');
	await api.updateDirectory(secret.id, { groupName: 'secret-group' });
	await api.user('reader', 'READER');

	await signIn(page, 'reader');
	await expect(page.getByRole('button', { name: 'Admin', exact: true })).toHaveCount(0);
	await openSequence(page, open.path);
	await expectPicture(current(page), open.images[0].name);
	page.once('dialog', (dialog) => dialog.accept());
	await page.locator('.photo-frame').hover();
	await page.getByTitle('Delete').click();
	await expect(page.getByText('Forbidden access')).toBeVisible();
	expect(await api.images(open.id)).toHaveLength(1);

	await treeRow(page, '03').click();
	await expect(page.getByText('Forbidden access')).toBeHidden();
	await treeRow(page, 'Secret').click();
	await expect(page.getByText('Forbidden access')).toBeVisible();
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await page.getByLabel('Search text').fill('secret');
	await expect(page.locator('.search-result-count')).toHaveText('0 matches');
});

test('administration: creating a user, giving a role, saving settings', async ({ page, browser }) => {
	await signIn(page);
	await page.getByRole('button', { name: 'Admin', exact: true }).click();
	await page.getByRole('button', { name: 'New user' }).click();
	const form = page.locator('form.modal');
	await form.getByLabel('Username').fill('writer');
	await form.getByLabel('Password').fill('writer');
	await form.getByLabel('Primary role').selectOption('WRITER');
	await form.getByRole('button', { name: 'Save' }).click();
	const row = page.getByRole('row', { name: /^writer / });
	await expect(row).toContainText('WRITER');

	await row.getByRole('button', { name: 'Roles' }).click();
	await page.getByPlaceholder('group name').fill('admin-journey');
	await page.getByRole('button', { name: 'Add role' }).click();
	await expect(page.getByRole('cell', { name: 'admin-journey' })).toBeVisible();

	for (const tab of ['Index management', 'Tags', 'Backup', 'Configure']) {
		await page.getByRole('button', { name: tab, exact: true }).click();
	}
	await expect(page.getByText(/^myPhotoDiary version \d/)).toBeVisible();

	// A writer finds their own settings, and only those, under Admin.
	const writer = await (await browser.newContext()).newPage();
	await signIn(writer, 'writer');
	await writer.getByRole('button', { name: 'Admin', exact: true }).click();
	await expect(writer.getByRole('button', { name: 'Users', exact: true })).toHaveCount(0);
	await writer.waitForLoadState('networkidle'); // the saved settings are in the form
	await writer.getByLabel('Slide show delay (seconds)').fill('7');
	const saved = writer.waitForResponse((response) => response.url().endsWith('/api/me') && response.request().method() === 'PATCH');
	await writer.getByRole('button', { name: 'Save' }).click();
	expect((await saved).ok()).toBe(true);
	await writer.reload();
	await writer.getByRole('button', { name: 'Admin', exact: true }).click();
	await expect(writer.getByLabel('Slide show delay (seconds)')).toHaveValue('7');
	await writer.context().close();
});
