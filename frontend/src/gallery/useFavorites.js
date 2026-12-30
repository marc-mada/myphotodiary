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
import { meApi } from '../api/navigation';

/**
 * The signed-in user's hearts (30/12/2026), stored in the account - shared
 * by the desktop screens and MobileApp. `toggle` shows the change at once,
 * puts it back if saving fails, and resolves to whether it was saved.
 */
export function useFavorites(enabled, reportError) {
	const [favorites, setFavorites] = useState(() => new Set());

	/** Reads the list again; resolves to the ids, most recently added first. */
	async function load() {
		const ids = await meApi.favorites();
		setFavorites(new Set(ids));
		return ids;
	}

	useEffect(() => {
		if (enabled) load().catch(reportError);
	}, [enabled]);

	function mark(id, favorite) {
		setFavorites((prev) => {
			const next = new Set(prev);
			if (favorite) next.add(id);
			else next.delete(id);
			return next;
		});
	}

	async function toggle(id) {
		const favorite = !favorites.has(id);
		mark(id, favorite);
		try {
			await meApi.setFavorite(id, favorite);
			return true;
		} catch (err) {
			mark(id, !favorite);
			reportError(err);
			return false;
		}
	}

	return { favorites, toggle, load };
}

/** Where to go after `id` left a list of favorites: its neighbor, or null when none is left. */
export function neighborId(images, id) {
	const index = images.findIndex((image) => image.id === id);
	const rest = images.filter((image) => image.id !== id);
	return rest[Math.min(Math.max(index, 0), rest.length - 1)]?.id ?? null;
}
