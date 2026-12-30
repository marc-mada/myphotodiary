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

import { useTranslation } from 'react-i18next';

const shapes = {
	memories: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',
	gallery: 'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h.1',
	search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
	admin: 'M5 3v9m0 5v4M2 14h6m4-11v3m0 5v10M9 8h6m4-5v11m0 5v2m-3-5h6',
	upload: 'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
	world: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
	map: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
	moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
	sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
	menu: 'M4 6h16M4 12h16M4 18h16',
	favorites: 'M12 20.5C5 15.5 3 12 3 8.8A4.8 4.8 0 0 1 12 6.5 4.8 4.8 0 0 1 21 8.8C21 12 19 15.5 12 20.5Z',
	share: 'M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M8.6 10.6l6.8-4.1 M8.6 13.4l6.8 4.1',
	back: 'M4 12h16M10 6l-6 6 6 6',
	edit: 'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4',
	strip: 'M3 4h18v16H3z M15 4v16m0-11h6m-6 6h6',
};

export function JournalIcon({ name }) {
	return (
		<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
			strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			<path d={shapes[name]} />
		</svg>
	);
}

export function JournalBrand({ onHome }) {
	const { t } = useTranslation();
	return (
		<button type="button" className="journal-brand" onClick={onHome} title={t('journal.home')}>
			<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
				{['#ff705a', '#ffad31', '#edce35', '#41c589', '#24bccc', '#5371ff', '#8654ed', '#ee63af'].map((color, i) => (
					<rect key={color} x="14" width="12" height="19" rx="6" transform={`rotate(${i * 45} 20 20)`} fill={color} opacity=".9" />
				))}
			</svg>
			{t('common.appName')}
		</button>
	);
}

export function JournalHeader({ account, onHome, onSearch, onPublish, query, onQuery, sidebarOpen, onToggleSidebar }) {
	const { t } = useTranslation();
	return (
		<header className="journal-header">
			<button type="button" className="journal-menu" aria-label={t('journal.menu')} aria-expanded={!!sidebarOpen} onClick={onToggleSidebar}>
				<JournalIcon name="menu" />
			</button>
			<JournalBrand onHome={onHome} />
			<form role="search" onSubmit={(event) => {
				event.preventDefault();
				onSearch(event.currentTarget.elements.query.value.trim());
			}}>
				<button type="submit" aria-label={t('nav.search')}><JournalIcon name="search" /></button>
				<input value={query} onChange={(event) => onQuery(event.target.value)} name="query" type="search" minLength={4} aria-label={t('nav.search')} placeholder={t('journal.searchHint')} />
			</form>
			<button className="journal-upload" title={t('gallery.publishPictures')} type="button" onClick={onPublish}>
				<JournalIcon name="upload" />{t('gallery.publishPictures')}
			</button>
			{account}
		</header>
	);
}

export function JournalNav({ active = 'gallery', onGallery, onSearch, onAdmin, onWorld, onFavorites, onLocate }) {
	const { t } = useTranslation();
	const tabs = [
		['gallery', onGallery],
		['search', onSearch],
		...(onWorld ? [['world', onWorld]] : []),
		...(onFavorites ? [['favorites', onFavorites]] : []),
		...(onAdmin ? [['admin', onAdmin]] : []),
	];
	return (
		<nav aria-label={t('common.appName')} className="journal-nav">
			{tabs.map(([id, action]) => (
				<button key={id} type="button" aria-current={active === id ? 'page' : undefined} onClick={action}>
					<JournalIcon name={id} />{t('nav.' + id)}
				</button>
			))}
			{onLocate && <button type="button" onClick={onLocate}><JournalIcon name="map" />{t('gallery.sequenceGeolocation')}</button>}
			{active === 'gallery' && <h2>{t('journal.folders')}</h2>}
		</nav>
	);
}

export function JournalSettings({ dark, onSwitchMode, onClassic }) {
	const { t } = useTranslation();
	return (
		<div className="journal-settings">
			<button type="button" onClick={onSwitchMode}>
				<JournalIcon name={dark ? 'sun' : 'moon'} />{t(dark ? 'journal.light' : 'journal.dark')}
			</button>
			<button type="button" onClick={onClassic}>
				<JournalIcon name="back" />{t('journal.classic')}
			</button>
		</div>
	);
}
