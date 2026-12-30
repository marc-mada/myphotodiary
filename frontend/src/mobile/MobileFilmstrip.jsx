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

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { Thumbnail } from '../gallery/Journal';

// Keep the full scroll range without mounting one button per search result.
const step = 62;
const buffer = 6;

// Same condition as the layout in mobileJournal.css: under the picture when
// upright, a column on its right when lying down (30/12/2026, explicit ask).
const LANDSCAPE = '(orientation: landscape)';
function subscribeLandscape(listener) {
	const query = window.matchMedia(LANDSCAPE);
	query.addEventListener('change', listener);
	return () => query.removeEventListener('change', listener);
}

export function MobileFilmstrip({ images, currentIndex, onSelect }) {
	const { t } = useTranslation();
	const rail = useRef(null);
	const vertical = useSyncExternalStore(subscribeLandscape, () => window.matchMedia(LANDSCAPE).matches, () => false);
	const scrollSide = vertical ? 'scrollTop' : 'scrollLeft';
	const lengthSide = vertical ? 'clientHeight' : 'clientWidth';
	const [range, setRange] = useState({ start: Math.max(0, currentIndex - buffer), end: currentIndex + buffer + 1 });

	function updateRange(node) {
		const start = Math.max(0, Math.floor(node[scrollSide] / step) - buffer);
		const end = Math.ceil((node[scrollSide] + node[lengthSide]) / step) + buffer;
		setRange(prev => prev.start === start && prev.end === end ? prev : { start, end });
	}

	useLayoutEffect(() => {
		const node = rail.current;
		function center() {
			node[scrollSide] = (currentIndex + 0.5) * step - node[lengthSide] / 2;
			updateRange(node);
		}
		center();
		// The initial observer notification must not undo an immediate swipe.
		let length = node[lengthSide];
		const resize = new ResizeObserver(() => {
			if (length === node[lengthSide]) return;
			length = node[lengthSide];
			center();
		});
		resize.observe(node);
		return () => resize.disconnect();
	}, [currentIndex, images.length, vertical]);

	return (
		<div className="phone-filmstrip" id="phone-filmstrip" ref={rail}
			role="group" aria-label={t('mobile.filmstrip')} onScroll={event => updateRange(event.currentTarget)}>
			<div style={{ [vertical ? 'height' : 'width']: images.length * step }}>
				{images.slice(range.start, range.end).map((image, offset) => {
					const index = range.start + offset;
					const video = image.mediaType === 'VIDEO';
					return (
						<button key={image.id} type="button" style={{ [vertical ? 'top' : 'left']: index * step + 3 }}
							aria-current={index === currentIndex}
							aria-label={`${index + 1} · ${video ? t('search.mediaTypeVideo') + ' · ' : ''}${image.description || image.name}`}
							onClick={() => onSelect(image.id)}>
							<Thumbnail src={image.thumbnailUrl || image.gridUrl} fallback={image.gridUrl} />
							{video && <span className="filmstrip-video-badge" aria-hidden="true" />}
						</button>
					);
				})}
			</div>
		</div>
	);
}
