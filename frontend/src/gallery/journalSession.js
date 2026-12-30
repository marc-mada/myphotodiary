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

// Keep only display choices on this browser, scoped to the signed-in user.
// Light/dark isn't one of them: it belongs to the account (presentation.js).
const defaults = { journal: false, stripVisible: true };

export function readPreferences(userName, surface = 'desktop') {
	if (!userName) return defaults;
	try {
		const value = JSON.parse(localStorage.getItem(preferenceKey(userName, surface)));
		if (!value) return defaults;
		return {
			journal: value.journal === true,
			stripVisible: value.stripVisible !== false,
		};
	} catch {
		return defaults;
	}
}

export function rememberPreferences(userName, { journal, stripVisible }, surface = 'desktop') {
	if (!userName) return;
	try {
		localStorage.setItem(preferenceKey(userName, surface), JSON.stringify({ journal, stripVisible }));
	} catch {
		// In restricted browsers the choices still work during this visit.
	}
}

function preferenceKey(userName, surface) {
	return (surface === 'mobile' ? 'mpd-mobile:' : 'mpd-display:') + userName;
}
