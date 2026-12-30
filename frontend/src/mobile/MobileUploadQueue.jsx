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

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { JournalIcon } from '../gallery/JournalNav';
import { isVideoFile } from '../upload/videoCompress';

function Preview({ file }) {
	const { t } = useTranslation();
	const tile = useRef(null);
	const [url, setUrl] = useState(null);
	const [failed, setFailed] = useState(false);
	const video = isVideoFile(file);

	// Decode only nearby files, particularly when selecting many large videos.
	useEffect(() => {
		let objectUrl;
		function release() {
			if (objectUrl) URL.revokeObjectURL(objectUrl);
			objectUrl = null;
		}
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) objectUrl ??= URL.createObjectURL(file);
			else release();
			setUrl(objectUrl);
		}, { rootMargin: '320px' });
		observer.observe(tile.current);
		return () => { observer.disconnect(); release(); };
	}, [file]);

	return (
		<div ref={tile} className="phone-preview">
			{failed ? <span>{t('journal.missingThumbnail')}</span> : url && (
				video ? <video src={url} muted playsInline preload="metadata" onError={() => setFailed(true)} />
					: <img src={url} alt="" decoding="async" onError={() => setFailed(true)} />
			)}
			{video && !failed && <span className="filmstrip-video-badge" aria-hidden="true" />}
		</div>
	);
}

export function hasSimilarFiles(files) {
	const seen = new Set();
	return files.some(file => {
		const key = file.size + ':' + file.name;
		if (seen.has(key)) return true;
		seen.add(key);
		return false;
	});
}

export function MobileUploadQueue({ files, onRemove }) {
	const { t, i18n } = useTranslation();
	const bytes = files.reduce((total, file) => total + file.size, 0);
	const mb = bytes >= 1000000;
	const size = new Intl.NumberFormat(i18n.language, {
		style: 'unit', unit: mb ? 'megabyte' : 'kilobyte', maximumFractionDigits: 1,
	}).format(bytes / (mb ? 1000000 : 1000));
	return (
		<section className="phone-queue">
			<header><strong>{t('journal.count', { count: files.length })}</strong><span>{size}</span></header>
			{hasSimilarFiles(files) && <small role="status">{t('mobile.similarFiles')}</small>}
			<ul>
				{files.map((file, index) => (
					<li key={file.name + '-' + file.lastModified + '-' + file.size + '-' + index}>
						<Preview file={file} />
						<button type="button" aria-label={t('mobile.removeFile', { name: file.name })} onClick={() => onRemove(index)}>
							<span aria-hidden="true">×</span>
						</button>
						<small title={file.name}>{file.name}</small>
					</li>
				))}
			</ul>
		</section>
	);
}

// Cancel drops the file being sent. Once it has been sent entirely the server
// is already storing it, so cancelling could no longer prevent the publication.
export function MobileTransfer({ progress, file, compressing, onStop, onCancel }) {
	const { t } = useTranslation();
	const dialog = useRef(null);
	const [stopping, setStopping] = useState(false);
	useLayoutEffect(() => {
		const node = dialog.current;
		node.showModal();
		return () => node.close();
	}, []);
	const { done, total, fraction } = progress;
	const status = compressing
		? t('upload.compressing', { name: file.name, percent: Math.round(compressing.fraction * 100) })
		: file.name;
	return (
		<dialog ref={dialog} className="phone-transfer" aria-label={t('mobile.uploading')} onCancel={event => event.preventDefault()}>
			<JournalIcon name="upload" />
			<strong aria-live="polite">{t('mobile.uploadingProgress', { done: done + 1, total })}</strong>
			<p>{status}</p>
			<progress aria-label={t('mobile.uploading')} max={total} value={done + (fraction ?? 0)} />
			{!compressing && fraction != null && <small>{fraction === 1 ? t('mobile.processing') : Math.floor(fraction * 100) + ' %'}</small>}
			{done + 1 < total && <button type="button" disabled={stopping} onClick={() => { setStopping(true); onStop(); }}>
				{t(stopping ? 'mobile.stopping' : 'mobile.stopAfter')}
			</button>}
			<button type="button" disabled={!compressing && fraction === 1} onClick={onCancel}>{t('common.cancel')}</button>
		</dialog>
	);
}
