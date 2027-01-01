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

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { folderLabel } from './journalPath';
import { JournalIcon } from './JournalNav';
import { directoryTreeApi } from '../api/navigation';
import './journal.css';

function Tags({ names }) {
	if (!names?.length) return null;
	return (
		<ul className="journal-tags">
			{names.map((name) => <li key={name}>{name}</li>)}
		</ul>
	);
}

function Rating({ image }) {
	const { t } = useTranslation();
	if (image.rating < 0 || image.rating == null) return null;
	return (
		<span className="journal-rating" role="img" aria-label={t('imageEdit.rateLevel', { level: image.rating + 1 })}>
			{'★'.repeat(image.rating + 1)}{'☆'.repeat(3 - image.rating)}
		</span>
	);
}

function DateTaken({ date }) {
	const { i18n } = useTranslation();
	if (!date) return null;
	const value = new Date(date);
	if (Number.isNaN(value.getTime())) return null;
	return <time dateTime={date}>{value.toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })}</time>;
}

// A personal heart (useFavorites.js) - only where the screen provides one.
function Heart({ favorite, label, onClick }) {
	const { t } = useTranslation();
	return (
		<button type="button" className="journal-heart" aria-pressed={favorite} title={t('nav.favorites')}
			aria-label={t('nav.favorites') + ' · ' + label} onClick={onClick}>
			<JournalIcon name="favorites" />
		</button>
	);
}

export function JournalDetails({ directory, image, onSequence, onImage, favorite = false, onFavorite }) {
	const { t } = useTranslation();
	return (
		<div className="journal-details">
			<section>
				<div className="journal-line">
					<strong>{directory.path || t('directoryTree.root')}</strong>
					{onSequence && <button type="button" onClick={onSequence}><JournalIcon name="edit" />{t('journal.editSequence')}</button>}
				</div>
				{directory.description && <p>{directory.description}</p>}
				<Tags names={directory.attributeNames} />
			</section>
			{image && (
				<section>
					<div className="journal-line">
						<strong>{image.name}</strong>
						<Rating image={image} />
						{onFavorite && <Heart favorite={favorite} label={image.name} onClick={onFavorite} />}
						{onImage && <button type="button" onClick={onImage}><JournalIcon name="edit" />{t('journal.editDetails')}</button>}
					</div>
					<div className="journal-facts">
						<DateTaken date={image.captureDate} />
						{image.latitude != null && image.longitude != null && <span>GPS {image.latitude}°, {image.longitude}°</span>}
					</div>
					{image.description && <p>{image.description}</p>}
					<Tags names={image.attributeNames} />
				</section>
			)}
		</div>
	);
}

export function Thumbnail({ src, fallback }) {
	const { t } = useTranslation();
	const [url, setUrl] = useState(src);
	const failed = !url;
	return failed
		? <span className="journal-missing">{t('journal.missingThumbnail')}</span>
		: <img src={url} alt="" loading="lazy" decoding="async" onError={() => setUrl(url === fallback ? null : fallback)} />;
}

// Heads the sub-folders and the pictures of a folder, so that the two groups
// are told apart at a glance.
export function SectionTitle({ icon, label, count }) {
	return <h2 className="journal-section"><JournalIcon name={icon} />{label}{count > 0 && <span>{count}</span>}</h2>;
}

export function JournalGrid({ restorePhoto, images, currentId, onSelect, directory, folders, onFolder, favorites, onFavorite, children }) {
	const { t } = useTranslation();
	// Thumbnails share the application's origin and session cookie. Native lazy
	// loading avoids starting a fetch for every item in a large sequence.
	function restoreSelection(button) {
		if (!button || restorePhoto?.current == null || restorePhoto.current !== currentId) return;
		restorePhoto.current = null;
		button.focus({ preventScroll: true });
		button.scrollIntoView({ block: 'nearest' });
	}

	return (
		<div className="journal-collection">
			{directory && (
				<section className="journal-intro">
					{directory.description && <p>{directory.description}</p>}
					<Tags names={directory.attributeNames} />
					{folders?.length > 0 && (
						<>
							<SectionTitle icon="folder" label={t('journal.folders')} count={folders.length} />
							<FolderTiles parent={directory.path} nodes={folders} onSelect={onFolder} />
						</>
					)}
					<SectionTitle icon="gallery" label={t('journal.media')} count={images.length} />
				</section>
			)}
			<div className="journal-grid" role="group" aria-label={t('journal.grid')}>
				{images.map((image) => (
					<div key={image.id} className="journal-tile">
						<button ref={image.id === currentId ? restoreSelection : null} type="button" aria-current={image.id === currentId} title={image.name} onClick={() => onSelect(image.id)}>
							<Thumbnail key={image.gridUrl || image.thumbnailUrl} src={image.gridUrl || image.thumbnailUrl} fallback={image.thumbnailUrl} />
							<strong>{image.mediaType === 'VIDEO' && '▶ '}{image.description || image.name}</strong>
							<span className="journal-facts"><DateTaken date={image.captureDate} /><Rating image={image} /></span>
						</button>
						{favorites && <Heart favorite={favorites.has(image.id)} label={image.name} onClick={() => onFavorite(image.id)} />}
					</div>
				))}
			</div>
			{children}
		</div>
	);
}

export function JournalToolbar({ path, onNavigate, hasImages, grid, onToggle, stripVisible, onToggleStrip, onShareFavorites, onSequence }) {
	const { t, i18n } = useTranslation();
	const parts = path ? path.split('/') : [];
	const paths = ['', ...parts.map((_, i) => parts.slice(0, i + 1).join('/'))];
	return (
		<div className="journal-toolbar">
			<nav aria-label={t('nav.gallery')}>
				{paths.map((value) => {
					const label = value ? folderLabel(value, i18n.language) : t('directoryTree.root');
					return value === path ? (
						<strong key={value} aria-current="page">{label}</strong>
					) : (
						<button key={value} type="button" onClick={() => onNavigate(value)}>{label}</button>
					);
				})}
			</nav>
			{onSequence && (
				<button type="button" onClick={onSequence}><JournalIcon name="edit" />{t('journal.editSequence')}</button>
			)}
			{onShareFavorites && (
				<button type="button" onClick={onShareFavorites}><JournalIcon name="share" />{t('mobile.shareFavorites')}</button>
			)}
			{hasImages && !grid && (
				<button type="button" aria-expanded={stripVisible} onClick={onToggleStrip} title={t(stripVisible ? 'journal.hideStrip' : 'journal.showStrip')}
					aria-label={t(stripVisible ? 'journal.hideStrip' : 'journal.showStrip')}>
					<JournalIcon name="strip" />
				</button>
			)}
			{hasImages && (
				<button type="button" onClick={onToggle}>
					<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
						{grid ? <path d="M1 2h14v12H1z M1 12l5-5 3 3 2-2 4 4" /> : <path d="M1 1h5v5H1z M10 1h5v5h-5z M1 10h5v5H1z M10 10h5v5h-5z" />}
					</svg>
					{t(grid ? 'journal.viewer' : 'journal.grid')}
				</button>
			)}
		</div>
	);
}

export function JournalFolders({ path, list, onSelect, onUp, disableShortcuts }) {
	const { t } = useTranslation();
	useEffect(() => {
		if (disableShortcuts) return;
		function onKey(event) {
			if (event.key !== 'ArrowUp' || event.target.closest('input, textarea, select, [contenteditable]')) return;
			event.preventDefault();
			onUp();
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [disableShortcuts, onUp]);

	return (
		<div className="journal-collection">
			<section className="journal-intro">
				<SectionTitle icon="folder" label={t('journal.folders')} count={list?.nodes?.length} />
			</section>
			{!list && <p role="status">{t('common.loading')}</p>}
			{list?.error && <p role="alert">{t('journal.loadError')}</p>}
			{list?.nodes?.length === 0 && <p>{t('directoryTree.noDirectories')}</p>}
			{list?.nodes && <FolderTiles parent={path} nodes={list.nodes} onSelect={onSelect} />}
		</div>
	);
}

export function FolderTiles({ parent, nodes, onSelect }) {
	const [covers, setCovers] = useState(new Map());
	useEffect(() => {
		if (!nodes.length) return;
		const controller = new AbortController();
		directoryTreeApi.covers(parent, controller.signal).then(result => {
			if (!controller.signal.aborted) setCovers(new Map(Object.entries(result)));
		}).catch(() => {
			// Older servers have no cover endpoint. Keep the folder icons.
			if (!controller.signal.aborted) setCovers(new Map());
		});
		return () => controller.abort();
	}, [parent, nodes]);

	const { t, i18n } = useTranslation();
	return (
		<div className="journal-folders">
			{nodes.map((node) => (
				<button type="button" key={node.path} onClick={() => onSelect(node)}>
					<FolderCover key={covers.get(node.path)} url={covers.get(node.path)} />
					<strong><JournalIcon name="folder" />{folderLabel(node.path, i18n.language)}</strong>
					{node.imageCount > 0 && <span>{t('journal.count', { count: node.imageCount })}</span>}
				</button>
			))}
		</div>
	);
}

function FolderCover({ url }) {
	const [failed, setFailed] = useState(false);
	return (
		<span className="journal-cover" aria-hidden="true">
			{url && !failed ? <img src={url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} /> : (
				<svg width="40" height="32" viewBox="0 0 40 32" aria-hidden="true">
					<path fill="currentColor" d="M0 5Q0 1 4 1H15L20 6H36Q40 6 40 10V27Q40 31 36 31H4Q0 31 0 27Z" />
					<rect x="3" y="9" width="34" height="18" rx="2" fill="white" />
					<rect y="12" width="40" height="19" rx="4" fill="var(--violet)" />
				</svg>
			)}
		</span>
	);
}
