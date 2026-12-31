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

// From frontend/: node --test test/journal.test.js
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
after(() => vite.close());
const { default: i18n } = await vite.ssrLoadModule('/src/i18n.js');
await i18n.changeLanguage('en');
const { JournalGrid, JournalDetails, JournalToolbar } = await vite.ssrLoadModule('/src/gallery/Journal.jsx');
const directory = { path: '2026/07/Sea', description: 'Our weekend', attributeNames: ['Trip'] };
const image = {
	id: 42, name: 'wave.jpg', description: 'Waves', rating: 3, attributeNames: ['Surf'],
	latitude: 0, longitude: 1, captureDate: '2026-07-14T16:30:00',
	thumbnailUrl: '/thumb', originalUrl: '/original',
};

test('sequence metadata stays separate from the current picture', () => {
	const details = renderToStaticMarkup(createElement(JournalDetails, { directory, image }));
	assert.match(details, /Our weekend.*Trip.*<\/section>.*wave.jpg.*★★★★.*GPS 0°, 1°.*Waves.*Surf/);
	const alone = renderToStaticMarkup(createElement(JournalDetails, { directory }));
	assert.match(alone, /Our weekend/);
	assert.doesNotMatch(alone, /wave.jpg|Surf|GPS/);
});

test('missing metadata and unstarred photos are valid', () => {
	const html = renderToStaticMarkup(createElement(JournalDetails, {
		directory: { path: '' }, image: { name: 'empty.jpg', rating: -1 },
	}));
	assert.match(html, /empty.jpg/);
	assert.doesNotMatch(html, /★|GPS|Invalid Date|<time/);
});

test('grid requests thumbnails only and distinguishes videos', () => {
	const html = renderToStaticMarkup(createElement(JournalGrid, {
		images: [image, { ...image, id: 43, mediaType: 'VIDEO', description: '', name: 'clip.mp4' }],
		currentId: 42,
	}));
	assert.match(html, /aria-current="true".*\/thumb.*Waves/);
	assert.match(html, /▶ clip.mp4/);
	assert.doesNotMatch(html, /original/);
});

test('preview labels are available in all supported languages', () => {
	for (const language of ['fr', 'es', 'de']) {
		const labels = (lng) => Object.keys(i18n.getResourceBundle(lng, 'translation').journal).sort();
		assert.deepEqual(labels(language), labels('en'));
	}
});

test('only calendar month segments are localized', async () => {
	const { folderLabel } = await import('../src/gallery/journalPath.js');
	assert.equal(folderLabel('2026/07', 'fr'), 'juillet');
	assert.equal(folderLabel('2026/07', 'de'), 'Juli');
	assert.equal(folderLabel('2026/07/01', 'en'), '01');
	assert.equal(folderLabel('Family/11', 'en'), '11');
	assert.equal(folderLabel('2026/13', 'en'), '13');
});

test('the breadcrumb offers only ancestors as navigation targets', async () => {
	const html = renderToStaticMarkup(createElement(JournalToolbar, { path: '2026/07/Sea' }));
	assert.match(html, /Root<\/button>.*2026<\/button>.*July<\/button>.*aria-current="page">Sea/);
});

test('desktop and mobile preferences survive sign-out and stay separate per account', async (t) => {
	const { readPreferences, rememberPreferences } = await import('../src/gallery/journalSession.js');
	const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
	t.after(() => {
		if (original) Object.defineProperty(globalThis, 'localStorage', original);
		else delete globalThis.localStorage;
	});
	const values = new Map();
	Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
		getItem: key => values.get(key),
		setItem: (key, value) => values.set(key, value),
	} });
	const defaults = { journal: false, stripVisible: true };
	const prefs = { journal: true, stripVisible: false };
	rememberPreferences('alice', prefs);
	rememberPreferences(null, defaults);
	assert.deepEqual(readPreferences('bob'), defaults);
	assert.deepEqual(readPreferences('alice'), prefs);
	assert.deepEqual(readPreferences('alice', 'mobile'), defaults);
	rememberPreferences('alice', prefs, 'mobile');
	assert.deepEqual(readPreferences('alice', 'mobile'), prefs);
	assert.deepEqual(readPreferences('bob', 'mobile'), defaults);
	Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('Storage disabled'); } });
	assert.doesNotThrow(() => rememberPreferences('alice', prefs));
	assert.deepEqual(readPreferences('alice'), defaults);
});

test('the preview sidebar exposes administration and location only when available', async () => {
	const { JournalNav } = await vite.ssrLoadModule('/src/gallery/JournalNav.jsx');
	const basic = renderToStaticMarkup(createElement(JournalNav));
	const full = renderToStaticMarkup(createElement(JournalNav, { onAdmin() {}, onLocate() {} }));
	for (const key of ['nav.admin', 'gallery.sequenceGeolocation']) {
		assert.ok(!basic.includes(i18n.t(key)));
		assert.ok(full.includes(i18n.t(key)));
	}
	assert.ok(basic.includes(i18n.t('nav.search')));
});

test('the filmstrip toggle belongs to the viewer and reflects its open state', async () => {
	const toolbar = (grid, stripVisible) => renderToStaticMarkup(createElement(JournalToolbar, {
		path: '2026/07/Sea', grid, stripVisible, hasImages: true,
	}));
	assert.doesNotMatch(toolbar(true, true), /aria-expanded/);
	assert.match(toolbar(false, true), /aria-expanded="true"/);
	assert.match(toolbar(false, false), /aria-expanded="false"/);
});

test('the grid keeps the sequence description and tags separate from picture captions', () => {
	const html = renderToStaticMarkup(createElement(JournalGrid, { directory, images: [image] }));
	assert.match(html, /Our weekend.*Trip.*Photos and videos<span>1<\/span>.*<\/section>.*Waves/);
	// The path in the toolbar names the folder, and carries the edit button.
	assert.doesNotMatch(html, /Sea/);
	const bar = renderToStaticMarkup(createElement(JournalToolbar, { path: 'Sea', hasImages: true, grid: true, onSequence() {} }));
	assert.match(bar, /<strong aria-current="page">Sea<\/strong>/);
	assert.ok(bar.includes(i18n.t('journal.editSequence')));
});

test('folder tiles preserve event names and omit zero counts for intermediate folders', async () => {
	const { JournalFolders } = await vite.ssrLoadModule('/src/gallery/Journal.jsx');
	const nodes = [
		{ path: '2026/07', imageCount: 0 },
		{ path: '2026/08', imageCount: 12 },
	];
	const html = renderToStaticMarkup(createElement(JournalFolders, { path: '2026', list: { nodes } }));
	assert.match(html, /July.*August.*12 items/);
	assert.doesNotMatch(html, /0 items/);
	const month = renderToStaticMarkup(createElement(JournalFolders, {
		path: '2026/07', list: { nodes: [{ path: '2026/07/01', imageCount: 1 }] },
	}));
	assert.match(month, /<strong>.*<\/svg>01<\/strong>.*1 item/);
});

test('the folder browser distinguishes loading, empty and failed lists', async () => {
	const { JournalFolders } = await vite.ssrLoadModule('/src/gallery/Journal.jsx');
	const render = (list) => renderToStaticMarkup(createElement(JournalFolders, { path: '2026', list }));
	assert.ok(render(null).includes(i18n.t('common.loading')));
	assert.ok(render({ nodes: [] }).includes(i18n.t('directoryTree.noDirectories')));
	assert.ok(render({ error: true }).includes(i18n.t('journal.loadError')));
});

test('tag filtering matches accents without changing the saved names or hidden selections', async () => {
	const { matchingTags, JournalTags } = await vite.ssrLoadModule('/src/gallery/JournalTags.jsx');
	const attributes = [{ id: 1, name: 'Été' }, { id: 2, name: 'Plage' }];
	assert.deepEqual(matchingTags(attributes, ' ETE '), [attributes[0]]);
	const html = renderToStaticMarkup(createElement(JournalTags, {
		title: 'Tags', attributes, selected: ['Été', 'Plage'], filter: 'ete',
	}));
	assert.match(html, /\(2\).*type="checkbox" checked="".*Été/);
	assert.doesNotMatch(html, /Plage/);
});

test('both import destinations stay visible and the manual mode hides the name field', async () => {
	const { ImportDestination } = await vite.ssrLoadModule('/src/gallery/JournalDialog.jsx');
	const render = (automatic) => renderToStaticMarkup(createElement(ImportDestination, {
		automatic, name: 'Trip', path: '2026/07/Sea',
	}));
	assert.match(render(true), /type="radio".*checked="".*sequence-name-input.*Trip.*2026\/07\/Sea/);
	assert.match(render(false), /type="radio".*type="radio".*checked="".*2026\/07\/Sea/);
	assert.doesNotMatch(render(false), /sequence-name-input/);
});

test('only preview dialogs get a photo preview and the new close button', async () => {
	const { Popup } = await vite.ssrLoadModule('/src/gallery/Popup.jsx');
	const render = (journalTitle) => renderToStaticMarkup(createElement(Popup, {
		open: true, journalTitle, preview: image, side: true,
	}, 'Form content'));
	assert.match(render('Edit'), /<dialog.*journal-side.*<button.*journal-preview.*Form content/);
	assert.match(render(null), /gallery-popup-backdrop.*legacy\/close-icon.png.*Form content/);
	assert.doesNotMatch(render(null), /<dialog/);
});

test('search grid can display pagination without an event heading', () => {
	const html = renderToStaticMarkup(createElement(JournalGrid, { images: [image] },
		createElement('button', null, 'More results')));
	assert.match(html, /Waves.*More results/);
	assert.doesNotMatch(html, /journal-intro/);
});

test('mixed months show events and both direct pictures in the same grid view', () => {
	const html = renderToStaticMarkup(createElement(JournalGrid, {
		directory: { ...directory, path: '2023/03' },
		folders: [{ path: '2023/03/Venise', imageCount: 9 }],
		images: [image, { ...image, id: 58, description: 'Lagoon' }],
	}));
	assert.match(html, /Folders<span>1<\/span>.*Venise.*9 items.*Photos and videos<span>2<\/span>.*Waves.*Lagoon/);
});

test('the preview keeps a home button and stable navigation in every section', async () => {
	const { JournalHeader, JournalNav } = await vite.ssrLoadModule('/src/gallery/JournalNav.jsx');
	assert.match(renderToStaticMarkup(createElement(JournalHeader)), /<button[^>]*class="journal-brand"/);
	const screens = ['gallery', 'search', 'admin'];
	for (const active of screens) {
		const html = renderToStaticMarkup(createElement(JournalNav, { active, onAdmin() {} }));
		const buttons = html.match(/<button.*?<\/button>/g);
		assert.deepEqual(buttons.map(b => b.includes('aria-current="page"')), screens.map(id => id === active));
	}
});

test('grid requests the intermediate tier with a legacy thumbnail fallback', () => {
	const grid = picture => renderToStaticMarkup(createElement(JournalGrid, { images: [picture] }));
	assert.match(grid({ ...image, gridUrl: '/grid' }), /src="\/grid"/);
	assert.match(grid(image), /src="\/thumb"/);
});

test('world map follows the folder calendar and preserves numeric event names and root photos', async () => {
	const { mapPoints, photoCount } = await import('../src/gallery/mapClusters.js');
	const location = { lat: 0, lng: 1, approximate: false, ids: [1, 2] };
	const points = mapPoints({ '2023/03/04': [location], '': [{ ...location, ids: [3] }] });
	assert.deepEqual(points.map(p => [p.path, p.year, p.month]), [['2023/03/04', '2023', '03'], ['', '', '']]);
	assert.equal(photoCount(points), 3);
});

test('photo clusters distinguish GPS and event positions even at the same coordinates', async () => {
	const { groupPoints } = await import('../src/gallery/mapClusters.js');
	const points = [
		{ x: 90, y: 30, approximate: false, ids: [1, 2] },
		{ x: 95, y: 30, approximate: false, ids: [3] },
		{ x: 90, y: 30, approximate: true, ids: [4] },
		{ x: 2000, y: 40, approximate: true, ids: [5] },
	];
	const groups = groupPoints(points, p => p, 500, 300);
	assert.deepEqual(groups.map(g => g.count), [3, 1]);
	assert.ok(Math.abs(groups[0].offset - groups[1].offset) >= 52);
	assert.equal(groupPoints(points, p => ({ x: (p.x - 89) * 32, y: p.y }), 500, 300).length, 3);
});

test('world map batches 42,000 co-located photos into a single marker', async () => {
	const { groupPoints } = await import('../src/gallery/mapClusters.js');
	const points = Array.from({ length: 42000 }, (_, i) => ({ ids: [i], approximate: false }));
	const groups = groupPoints(points, () => ({ x: 150, y: 120 }), 1200, 800);
	assert.equal(groups.length, 1);
	assert.equal(groups[0].count, 42000);
});

test('mobile tabs keep their order and the photo has separate open and rating controls', async () => {
	const { MobileTabs, MobileLibrary } = await vite.ssrLoadModule('/src/mobile/MobileLibrary.jsx');
	const tabs = renderToStaticMarkup(createElement(MobileTabs, { active: 'world' }));
	const labels = ['nav.gallery', 'mobile.searchTab', 'nav.world', 'mobile.publish'].map(key => i18n.t(key));
	assert.deepEqual([...tabs.matchAll(/<\/svg>([^<]+)<\/button>/g)].map(match => match[1]), labels);
	assert.equal((tabs.match(/aria-current="page"/g) || []).length, 1);
	const html = renderToStaticMarkup(createElement(MobileLibrary, {
		path: directory.path, directory, scroll: { current: { top: 0 } }, images: [{ ...image, gridUrl: '/grid' }], nodes: [], currentId: image.id,
	}));
	assert.match(html, /phone-open.*aria-current="true".*src="\/grid".*<\/button>.*phone-rate.*★ 4/);
	assert.match(html, /Our weekend/);
});

test('both mobile menus respect the capture setting and offer a way to switch views', async () => {
	const { MobileMenuPanel } = await vite.ssrLoadModule('/src/mobile/MobileMenuPanel.jsx');
	for (const journal of [true, false]) {
		const menu = props => renderToStaticMarkup(createElement(MobileMenuPanel, { journal, ...props }));
		const basic = menu({});
		assert.ok(basic.includes(i18n.t(journal ? 'journal.classic' : 'journal.preview')));
		assert.equal(basic.includes(i18n.t('mobile.go')), !journal);
		const capture = menu({ onCamera() {}, onFilm() {} });
		for (const action of ['mobile.camera', 'mobile.film']) {
			assert.ok(!basic.includes(i18n.t(action)));
			assert.ok(capture.includes(i18n.t(action)));
		}
	}
});

test('mobile comments keep photo and sequence text separate and require a change before saving', async () => {
	const { MobileComments } = await vite.ssrLoadModule('/src/mobile/MobileComments.jsx');
	const render = props => renderToStaticMarkup(createElement(MobileComments, props));
	const photo = render({ image, directory });
	assert.match(photo, /<dialog.*Waves.*phone-stars.*phone-save" disabled/);
	assert.doesNotMatch(photo, /Our weekend/);
	const sequence = render({ directory });
	assert.match(sequence, /Our weekend/);
	assert.doesNotMatch(sequence, /phone-stars/);
});

test('mobile search restores a zero rating, text and tags in the preview only when supplied', async () => {
	const { MobileSearchPage } = await vite.ssrLoadModule('/src/mobile/MobileSearchPage.jsx');
	const allAttributes = [{ id: 1, name: 'Surf' }];
	const html = renderToStaticMarkup(createElement(MobileSearchPage, {
		journal: true, allAttributes, initial: { text: 'Waves', minRating: 0, attributeNames: ['Surf'] },
	}));
	assert.match(html, /Waves.*br-active.*journal-tag-picker.*checked.*Surf.*phone-clear/);
	const classic = renderToStaticMarkup(createElement(MobileSearchPage, { allAttributes }));
	assert.match(classic, /mobile-attribute-checklist/);
	assert.doesNotMatch(classic, /journal-tag-picker|phone-clear/);
});

test('mobile filmstrip bounds the thumbnail count and marks the active video without loading full media', async () => {
	const { MobileFilmstrip } = await vite.ssrLoadModule('/src/mobile/MobileFilmstrip.jsx');
	const images = Array.from({ length: 42000 }, (_, id) => ({
		id, name: 'picture-' + id, mediaType: id === 35000 ? 'VIDEO' : 'IMAGE',
		thumbnailUrl: '/thumb-' + id, webUrl: '/full-' + id, rating: 3,
	}));
	const html = renderToStaticMarkup(createElement(MobileFilmstrip, { images, currentIndex: 35000 }));
	assert.ok((html.match(/<button/g) || []).length < 30);
	assert.equal((html.match(/aria-current="true"/g) || []).length, 1);
	assert.match(html, /aria-current="true"[^>]+picture-35000.*src="\/thumb-35000".*filmstrip-video-badge/);
	assert.doesNotMatch(html, /\/full-|★/);
});

test('mobile import keeps the original file pickers and gates the new controls on the preview', async () => {
	for (const [component, accept, capture] of [
		['MobileUploadPage', 'image/*,video/*', false],
		['MobileCameraPage', 'image/*', true],
		['MobileMoviePage', 'video/mp4', true],
	]) {
		const page = (await vite.ssrLoadModule('/src/mobile/' + component + '.jsx'))[component];
		for (const journal of [true, false]) {
			const html = renderToStaticMarkup(createElement(page, { journal }));
			assert.ok(html.includes('accept="' + accept + '"'));
			assert.equal(html.includes('capture="environment"'), capture);
			assert.equal(html.includes('multiple=""'), !capture);
			assert.equal(html.includes('phone-pick'), journal);
			if (journal) assert.match(html, /phone-send" disabled/);
		}
	}
});

test('shared imports show removable items and await a destination in existing-folder mode', async () => {
	const { MobileImportForm } = await vite.ssrLoadModule('/src/mobile/MobileImportForm.jsx');
	const { hasSimilarFiles } = await vite.ssrLoadModule('/src/mobile/MobileUploadQueue.jsx');
	const photo = { name: 'sea.jpg', type: 'image/jpeg', size: 2011 };
	const video = { name: 'walk.mp4', type: 'video/mp4', size: 4011 };
	const initialFiles = [photo, video];
	assert.equal(hasSimilarFiles(initialFiles), false);
	assert.equal(hasSimilarFiles([photo, { ...photo }]), true);
	assert.equal(hasSimilarFiles([photo, { ...photo, size: 2000 }]), false);
	const render = targetPath => renderToStaticMarkup(createElement(MobileImportForm, { journal: true, initialFiles, targetPath }));
	const empty = render(null);
	assert.equal((empty.match(/class="phone-preview"/g) || []).length, 2);
	assert.match(empty, /sea.jpg.*filmstrip-video-badge.*walk.mp4.*phone-send" disabled/);
	assert.doesNotMatch(empty, /type="file"/);
	assert.doesNotMatch(render('2023/03'), /phone-send" disabled/);
	assert.match(render(undefined), /type="text"/);
});

test('mobile transfer distinguishes batch position from file progress and stops only between files', async () => {
	const { MobileTransfer } = await vite.ssrLoadModule('/src/mobile/MobileUploadQueue.jsx');
	const render = done => renderToStaticMarkup(createElement(MobileTransfer, {
		progress: { done, total: 3, fraction: 0.25 }, file: { name: 'photo.jpg' },
	}));
	assert.match(render(1), /photo.jpg.*max="3" value="1.25".*25 %.*<button/);
	assert.ok(render(1).includes(i18n.t('mobile.stopAfter')));
	assert.ok(!render(2).includes(i18n.t('mobile.stopAfter')));
});

test('an upload can be cancelled, even a single file, until the server has it all', async () => {
	const { MobileTransfer } = await vite.ssrLoadModule('/src/mobile/MobileUploadQueue.jsx');
	const cancel = props => renderToStaticMarkup(createElement(MobileTransfer, { file: { name: 'sea.jpg' }, ...props }))
		.match(/<button[^>]*>[^<]*<\/button>/g).at(-1);
	assert.equal(cancel({ progress: { done: 0, total: 1, fraction: 0.4 } }), `<button type="button">${i18n.t('common.cancel')}</button>`);
	assert.match(cancel({ progress: { done: 0, total: 1, fraction: 1 } }), /disabled/);
	assert.doesNotMatch(cancel({ progress: { done: 0, total: 1 }, compressing: { fraction: 1 } }), /disabled/);
});

test('mobile dates are local and videos use their stored thumbnail', async () => {
	const { localDate, mobilePhoto } = await vite.ssrLoadModule('/src/mobile/mobileCollections.js');
	assert.equal(localDate(new Date(2024, 1, 29, 0, 5)), '2024-02-29');
	assert.equal(mobilePhoto({ id: 8, mediaType: 'VIDEO' }).gridUrl, '/api/images/8/thumbnail');
});

test('hearts appear on desktop only where a screen provides them', async () => {
	const { neighborId } = await vite.ssrLoadModule('/src/gallery/useFavorites.js');
	const { JournalNav } = await vite.ssrLoadModule('/src/gallery/JournalNav.jsx');
	const grid = props => renderToStaticMarkup(createElement(JournalGrid, { images: [image, { ...image, id: 43 }], ...props }));
	assert.doesNotMatch(grid({}), /journal-heart/);
	assert.deepEqual(grid({ favorites: new Set([43]) }).match(/journal-heart" aria-pressed="\w+"/g), ['journal-heart" aria-pressed="false"', 'journal-heart" aria-pressed="true"']);
	assert.doesNotMatch(renderToStaticMarkup(createElement(JournalDetails, { directory, image })), /journal-heart/);
	assert.ok(!renderToStaticMarkup(createElement(JournalNav)).includes(i18n.t('nav.favorites')));
	const list = [{ id: 1 }, { id: 2 }, { id: 3 }];
	assert.deepEqual([neighborId(list, 1), neighborId(list, 3), neighborId([{ id: 1 }], 1)], [2, 2, null]);
});

test('light and dark follow the account presentation', async () => {
	const { isDarkPresentation, modePresentation, PRESENTATIONS } = await vite.ssrLoadModule('/src/presentation.js');
	assert.deepEqual(PRESENTATIONS.filter(id => !isDarkPresentation(id)), ['bright', 'titanium', 'old-rose', 'lagoon']);
	assert.equal(isDarkPresentation(undefined), true);
	for (const dark of [true, false]) assert.equal(isDarkPresentation(modePresentation(dark)), dark);
});

test('the mobile path shows every level and links to the ones above', async () => {
	const { PhonePath } = await vite.ssrLoadModule('/src/mobile/MobileLibrary.jsx');
	const html = renderToStaticMarkup(createElement(PhonePath, { path: '2026/07/Sea' }));
	assert.match(html, /phone-up.*Home<\/button>.*2026<\/button>.*July<\/button>.*aria-current="page">Sea/);
});

test('favorites can be shared from the preview only', async () => {
	const { MobileSharePopup } = await vite.ssrLoadModule('/src/mobile/MobileSharePopup.jsx');
	const popup = props => renderToStaticMarkup(createElement(MobileSharePopup, { open: true, ...props }));
	assert.ok(!popup({}).includes(i18n.t('mobile.shareFavorites')));
	assert.ok(popup({ onShareFavorites() {} }).includes(i18n.t('mobile.shareFavorites')));
});

test('the mobile gallery window stays bounded from the first to the last row', async () => {
	const { gridWindow } = await vite.ssrLoadModule('/src/mobile/MobileLibrary.jsx');
	for (const top of [-150, 800000, 1679200]) {
		const range = gridWindow(42000, 3, 120, top, 800);
		assert.ok(range.end - range.start <= 48);
		assert.equal(range.paddingTop + (range.end - range.start) / 3 * 120 + range.paddingBottom, 1680000);
	}
	assert.equal(gridWindow(42000, 3, 120, 1679200, 800).end, 42000);
});
