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

import { expect } from '@playwright/test';

// What a finger does, for the phone journeys.

const sessions = new WeakMap();

/** Real touch events: `points` is a list of finger positions over time. */
export async function touch(page, points) {
	// One session per page: closing it cancels a gesture still being handled.
	if (!sessions.has(page)) sessions.set(page, await page.context().newCDPSession(page));
	const client = sessions.get(page);
	const send = (type, fingers) => client.send('Input.dispatchTouchEvent', { type, touchPoints: fingers.map(([x, y], id) => ({ x, y, id })) });
	await send('touchStart', points[0]);
	for (const fingers of points.slice(1)) await send('touchMove', fingers);
	await send('touchEnd', []);
}

export async function swipe(page, dx) {
	// Near the right edge: still on the picture when a side panel covers the rest.
	const from = dx < 0 ? 390 : 390 - dx;
	await touch(page, [[[from, 420]], [[from + dx / 2, 420]], [[from + dx, 420]]]);
}

/** Two fingers moving from one distance to another. */
export async function pinch(page, from, to) {
	const at = (distance) => [[206 - distance / 2, 420], [206 + distance / 2, 420]];
	await touch(page, [at(from), at((from + to) / 2), at(to)]);
}

/**
 * The operating system's share sheet can't be driven from here:
 * navigator.share is replaced by a recorder.
 */
export function recordSharedLinks(page) {
	return page.addInitScript(() => {
		Object.defineProperty(navigator, 'share', { configurable: true, value: async (data) => { window.sharedLink = data.url; } });
	});
}

export const sharedLink = async (page) => {
	await expect.poll(() => page.evaluate(() => window.sharedLink)).toBeTruthy();
	return page.evaluate(() => window.sharedLink);
};
