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

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { appSettingsApi } from '../api/appSettings';
import { directoryTreeApi, meApi } from '../api/navigation';
import { shareApi } from '../api/share';
import { copyTextToClipboard } from '../clipboard';
import { collectionPhotos } from '../mobile/mobileCollections';
import { useForbiddenAwareError } from '../temporaryMessage';
import { Filmstrip } from './Filmstrip';
import { ImageViewer } from './ImageViewer';
import { JournalDetails, JournalGrid } from './Journal';
import { JournalIcon, JournalNav } from './JournalNav';
import { neighborId, useFavorites } from './useFavorites';

/**
 * Gallery 3.0, desktop: the user's own favorites (30/12/2026, explicit ask)
 * - the counterpart of the mobile Favorites page. Browsed like a sequence,
 * but read-only: comments and tags are edited in the picture's own
 * sequence, one click away (`onGoToDirectory`).
 */
export function FavoritesScreen({ navigation, settings, stripVisible, onGoToDirectory }) {
	const { t } = useTranslation();
	const [images, setImages] = useState(null);
	const [currentId, setCurrentId] = useState(null);
	const [grid, setGrid] = useState(true);
	const [directory, setDirectory] = useState(null);
	const [preferences, setPreferences] = useState(null);
	const [videoSharingAllowed, setVideoSharingAllowed] = useState(false);
	const [error, setError] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const feedbackTimer = useRef(null);
	const restorePhoto = useRef(null);
	const reportError = useForbiddenAwareError(setError);
	const { favorites, toggle, load } = useFavorites(false, reportError);

	useEffect(() => {
		load()
			.then((ids) => collectionPhotos('favorites', ids))
			.then((photos) => {
				setImages(photos);
				setCurrentId(photos[0]?.id ?? null);
			})
			.catch((err) => {
				setImages([]);
				reportError(err);
			});
		meApi.get().then(setPreferences).catch(reportError);
		appSettingsApi.get().then((s) => setVideoSharingAllowed(s.allowVideoSharing)).catch(() => {});
		return () => clearTimeout(feedbackTimer.current);
	}, []);

	const index = images ? images.findIndex((image) => image.id === currentId) : -1;
	const current = index >= 0 ? images[index] : null;

	useEffect(() => {
		if (current == null || directory?.id === current.directoryId) return;
		let cancelled = false;
		setDirectory(null);
		directoryTreeApi.byId(current.directoryId)
			.then((result) => { if (!cancelled) setDirectory(result); })
			.catch((err) => { if (!cancelled) reportError(err); });
		return () => { cancelled = true; };
	}, [current?.directoryId]);

	async function removeFavorite(id) {
		setError(null);
		if (!(await toggle(id))) return;
		if (currentId === id) setCurrentId(neighborId(images, id));
		if (images.length === 1) setGrid(true);
		setImages((prev) => prev.filter((image) => image.id !== id));
	}

	async function copyLink(path, warning) {
		await copyTextToClipboard(`${window.location.origin}${path}`);
		clearTimeout(feedbackTimer.current);
		setFeedback(warning ?? t('gallery.linkCopied'));
		feedbackTimer.current = setTimeout(() => setFeedback(null), warning ? 8000 : 2500);
	}

	async function shareAll() {
		setError(null);
		try {
			const shared = await shareApi.shareFavorites(null);
			await copyLink(`/share/search/${shared.id}?token=${encodeURIComponent(shared.token)}`,
				shared.truncated ? t('search.shareTruncated', { count: shared.sharedCount, total: shared.matchCount }) : null);
		} catch (err) {
			reportError(err);
		}
	}

	async function shareCurrent() {
		setError(null);
		try {
			const { token } = await shareApi.getImageShareToken(current.id);
			await copyLink(`/share/image/${current.id}?token=${encodeURIComponent(token)}`);
		} catch (err) {
			reportError(err);
		}
	}

	function switchView() {
		restorePhoto.current = grid ? null : currentId;
		setGrid(!grid);
	}

	return (
		<div className="gallery-screen journal-gallery">
			<div className="gallery-layout">
				<aside className="gallery-sidebar">
					<JournalNav {...navigation} />
					{settings}
				</aside>
				<div className="gallery-main">
					{error && <p className="form-error">{error}</p>}
					{feedback && <p className="copy-feedback">{feedback}</p>}
					<div className="journal-results-bar">
						<h1>{t('nav.favorites')}</h1>
						{images?.length > 0 && (
							<>
								<span>{t('journal.count', { count: images.length })}</span>
								<button type="button" onClick={shareAll}
									disabled={!videoSharingAllowed && images.every((image) => image.mediaType === 'VIDEO')}>
									<JournalIcon name="share" />{t('mobile.shareFavorites')}
								</button>
								<button type="button" onClick={switchView}>{t(grid ? 'journal.viewer' : 'journal.grid')}</button>
							</>
						)}
					</div>
					{images == null ? <p className="journal-favorites-hint" role="status">{t('common.loading')}</p> : grid || current == null ? (
						<>
							<p className="journal-favorites-hint">{t(images.length ? 'mobile.personal' : 'mobile.noFavorites')}</p>
							<JournalGrid restorePhoto={restorePhoto} images={images} currentId={currentId}
								favorites={favorites} onFavorite={removeFavorite}
								onSelect={(id) => { setCurrentId(id); setGrid(false); }} />
						</>
					) : (
						<>
							<div className="gallery-body">
								<ImageViewer
									image={current}
									hasPrevious={index > 0}
									hasNext={index < images.length - 1}
									onPrevious={() => setCurrentId(images[index - 1].id)}
									onNext={() => setCurrentId(images[index + 1].id)}
									nextImage={images[index + 1] ?? null}
									onNavigateUp={switchView}
									onGoToDirectory={directory ? () => onGoToDirectory({ directoryPath: directory.path, imageId: current.id }) : undefined}
									onCopyImageLink={shareCurrent}
									onCopySequenceLink={shareAll}
									copySequenceLinkTitle={t('mobile.shareFavorites')}
									videoSharingAllowed={videoSharingAllowed}
									slideShowIntervalMs={preferences ? preferences.slideShowInterval * 1000 : undefined}
									postItFadeDelayMs={preferences ? preferences.postItFadeDelay * 1000 : undefined}
									sequenceDescription={directory?.description}
									onOpenSequencePopup={() => {}}
									onOpenImagePopup={() => {}}
								/>
								{stripVisible && <Filmstrip images={images} currentId={currentId} onSelect={setCurrentId} />}
							</div>
							{directory && <JournalDetails directory={directory} image={current} favorite onFavorite={() => removeFavorite(current.id)} />}
						</>
					)}
				</div>
			</div>
		</div>
	);
}
