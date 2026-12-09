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
import { StarRating } from '../gallery/StarRating';

// Image.NOT_RATED on the backend - "0 stars".
const NOT_RATED = -1;

/**
 * Rates one picture from 0 to 4 stars (20/11/2026, explicit ask), opened by
 * tapping the star (or star outline) of a mosaic thumbnail. Tapping a star
 * of the bar, or "No star", saves at once and closes - one tap, no separate
 * Save button. Same frame as MobileSharePopup (backdrop and card as
 * siblings, error shown inside the popup since it covers the page's own
 * error line).
 */
export function MobileRatingPopup({ image, onClose, onRate, busy, error }) {
	const { t } = useTranslation();
	if (!image) return null;

	return (
		<>
			<div className="mobile-share-backdrop" onClick={onClose} />
			<div className="mobile-share-popup mobile-rating-popup">
				<button type="button" className="mobile-share-close" onClick={onClose}>
					{t('common.close')}
				</button>
				<p className="mobile-rating-name">{image.name}</p>
				{error && <p className="form-error">{error}</p>}
				<StarRating rating={image.rating} onChange={(level) => !busy && onRate(level)} readOnly={busy} />
				<button type="button" onClick={() => onRate(NOT_RATED)} disabled={busy || image.rating === NOT_RATED}>
					{t('mobile.noStar')}
				</button>
			</div>
		</>
	);
}
