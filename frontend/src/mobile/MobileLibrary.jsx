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

import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { JournalIcon } from '../gallery/JournalNav';
import { FolderTiles, SectionTitle, Thumbnail } from '../gallery/Journal';
import { folderLabel } from '../gallery/journalPath';
import { MobileIcon } from './MobileIcon';

export function MobileTabs({ active, onSelect }) {
	const { t } = useTranslation();
	return (
		<nav className="phone-tabs" aria-label={t('common.appName')}>
			{['gallery', 'search', 'world', 'upload'].map(tab => (
				<button type="button" key={tab} onClick={() => onSelect(tab)} aria-current={active === tab ? 'page' : undefined}>
					<JournalIcon name={tab} />
					{t(tab === 'upload' ? 'mobile.publish' : tab === 'search' ? 'mobile.searchTab' : 'nav.' + tab)}
				</button>
			))}
		</nav>
	);
}

// Keep whole rows around the viewport. Padding represents unmounted rows,
// so jumping through a long collection retains the native scroll range.
export function gridWindow(count, columns, step, top, height) {
	const startRow = Math.max(0, Math.min(Math.ceil(count / columns) - 1, Math.floor(top / step)) - 4);
	const endRow = Math.max(startRow + 1, Math.ceil((top + height) / step) + 4);
	return {
		start: startRow * columns, end: Math.min(count, endRow * columns),
		paddingTop: startRow * step, paddingBottom: Math.max(0, Math.ceil(count / columns) - endRow) * step,
	};
}

// Second row of the top bar: the arrow goes up, the names show the complete
// path and lead straight to any folder above.
export function PhonePath({ path, onBack, onNavigate }) {
	const { t, i18n } = useTranslation();
	const parts = path ? path.split('/') : [];
	const paths = ['', ...parts.map((_, i) => parts.slice(0, i + 1).join('/'))];
	return (
		<nav className="phone-path" aria-label={t('nav.gallery')}>
			<button type="button" className="phone-up" aria-label={t('mobile.back')} onClick={onBack}><JournalIcon name="back" /></button>
			<div key={path} ref={node => { if (node) node.scrollLeft = node.scrollWidth; }}>
				{paths.map(value => {
					const label = value ? folderLabel(value, i18n.language) : t('journal.home');
					return value === path ? <strong key={value} aria-current="page">{label}</strong>
						: <button key={value} type="button" onClick={() => onNavigate(value)}>{label}</button>;
				})}
			</div>
		</nav>
	);
}

export function MobileLibrary({ path, nodes, directory, images, currentId, search, loading, scroll,
	collection, onCollection, favorites, onFavorite, onBack, onFolder, onOpen, onRate, onShare, onEdit }) {
	const { t, i18n } = useTranslation();
	const main = useRef(null);
	const grid = useRef(null);
	const [range, setRange] = useState({ start: 0, end: 120 });
	useLayoutEffect(() => {
		const container = main.current;
		if (!container) return;
		const node = grid.current;
		let columns, step;
		function sizeCells() {
			const style = getComputedStyle(node);
			const gap = parseFloat(style.columnGap);
			columns = style.gridTemplateColumns.split(' ').length;
			step = (node.clientWidth + gap) / columns;
			return gap;
		}
		// Back where the list was left, unless the viewer has moved on to a
		// picture that isn't visible from there: then show that one.
		function restore() {
			container.scrollTop = scroll.current.top;
			if (!scroll.current.reveal) return;
			const index = images.findIndex(image => image.id === currentId);
			if (node && index >= 0) {
				const row = node.getBoundingClientRect().top - container.getBoundingClientRect().top
					+ container.scrollTop + Math.floor(index / columns) * step;
				// The count/Share row stays stuck over the top of the grid.
				const bar = node.previousElementSibling.offsetHeight;
				if (row < container.scrollTop + bar || row + step > container.scrollTop + container.clientHeight) {
					container.scrollTop = row - (container.clientHeight - step) / 2;
				}
			}
			scroll.current = { top: container.scrollTop };
		}
		if (!node || images.length <= 120) {
			setRange({ start: 0, end: 120 });
			if (node) sizeCells();
			restore();
			return;
		}
		function measure() {
			const top = container.getBoundingClientRect().top - node.getBoundingClientRect().top;
			const next = gridWindow(images.length, columns, step, top, container.clientHeight);
			setRange(old => old.start === next.start && old.end === next.end && old.paddingTop === next.paddingTop
				&& old.paddingBottom === next.paddingBottom ? old : next);
		}
		function layout(first) {
			const gap = sizeCells();
			// Establish the full scroll height before restoring a deep position.
			if (first) {
				node.style.minHeight = (Math.ceil(images.length / columns) * step - gap) + 'px';
				restore();
			}
			measure();
			node.style.minHeight = '';
		}
		layout(true);
		const observer = new ResizeObserver(() => layout(false));
		observer.observe(container);
		container.addEventListener('scroll', measure);
		return () => { observer.disconnect(); container.removeEventListener('scroll', measure); };
	}, [loading, scroll, images.length]);
	const label = (value) => folderLabel(value, i18n.language);
	const title = collection ? t('mobile.' + collection.type) : search ? t('nav.search') : path ? label(path) : t('nav.gallery');
	if (loading) return <p className="phone-empty" role="status">{t('common.loading')}</p>;
	return (
		<main ref={main} className="phone-collection" onScroll={event => { scroll.current.top = event.currentTarget.scrollTop; }}>
			{collection && <button type="button" className="phone-parent" onClick={onBack}>
				<JournalIcon name="back" />{t('nav.gallery')}
			</button>}
			<div className="phone-title">
				<h1>{title}</h1>
				{!search && directory && <button type="button" aria-label={t('journal.editSequence')} onClick={onEdit}><JournalIcon name="edit" /></button>}
			</div>
			{!search && !path && onCollection && <div className="phone-collections">
				<button type="button" onClick={() => onCollection('favorites')}><span aria-hidden="true">♥</span>{t('mobile.favorites')}</button>
				<button type="button" onClick={() => onCollection('memories')}><JournalIcon name="memories" />{t('mobile.memories')}</button>
			</div>}
			{collection && <p>{collection.type === 'favorites' ? t('mobile.personal') :
				new Date(collection.date + 'T12:00:00').toLocaleDateString(i18n.language, { day: 'numeric', month: 'long' })}</p>}
			{!search && directory?.description && <p>{directory.description}</p>}
			{!search && nodes.length > 0 && <>
				<SectionTitle icon="folder" label={t('journal.folders')} count={nodes.length} />
				<FolderTiles parent={path} nodes={nodes} onSelect={onFolder} />
			</>}
			{images.length > 0 ? (
				<>
					<div className="phone-photo-title">
						<SectionTitle icon="gallery" label={t('journal.media')} count={images.length} />
						<button type="button" onClick={onShare}><MobileIcon name="share" />{t('mobile.share')}</button>
					</div>
					<div ref={grid} className="phone-photos" style={{ paddingTop: range.paddingTop, paddingBottom: range.paddingBottom }}>
						{images.slice(range.start, range.end).map(image => (
							<div key={image.id} className="phone-picture">
								<button type="button" className="phone-open" onClick={() => onOpen(image.id)}
									aria-label={image.description || image.name} aria-current={image.id === currentId}>
									<Thumbnail src={image.gridUrl || image.thumbnailUrl} fallback={image.thumbnailUrl} />
									{image.mediaType === 'VIDEO' && <span className="filmstrip-video-badge" />}
								</button>
								{collection?.type === 'memories' && <span className="phone-year">{image.captureDate?.slice(0, 4)}</span>}
								{favorites && <button type="button" className="phone-fav" aria-pressed={favorites.has(image.id)}
									aria-label={t('mobile.favorites') + ' · ' + image.name} onClick={() => onFavorite(image.id)}>
									<span>{favorites.has(image.id) ? '♥' : '♡'}</span>
								</button>}
								<button type="button" className="phone-rate" onClick={() => onRate(image.id)}
									aria-label={t('mobile.rateImage') + ' · ' + image.name}>
									<span>{image.rating >= 0 ? '★ ' + (image.rating + 1) : '☆'}</span>
								</button>
							</div>
						))}
					</div>
				</>
			) : (search || !nodes.length) && <p className="phone-empty">{t(collection ? (collection.type === 'favorites' ? 'mobile.noFavorites' : 'mobile.noMemories') : search ? 'imageViewer.noMatches' : 'mobile.noPicturesYet')}</p>}
		</main>
	);
}
