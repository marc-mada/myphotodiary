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

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test as base, expect } from '@playwright/test';
import { SAMPLES_DIR } from './settings.js';

export { expect };

/** Names in the WhatsApp style, which the server reads the date from. */
export function photoName(date, number = 1) {
	return `IMG-${date.replaceAll('-', '')}-WA${String(number).padStart(4, '0')}.jpg`;
}

/** A generated picture (1 to 6) ready for a file input, under any name. */
export function photoFile(name, sample = 1) {
	return { name, mimeType: 'image/jpeg', buffer: readFileSync(join(SAMPLES_DIR, `${sample}.jpg`)) };
}

export function videoFile(name) {
	return { name, mimeType: 'video/mp4', buffer: readFileSync(join(SAMPLES_DIR, 'clip.mp4')) };
}

/**
 * The server's own API, as admin: prepares what a journey starts from and
 * checks what it really saved. Each journey uses a sequence of its own, so
 * they can run side by side on the same server.
 */
class Api {
	constructor(request) {
		this.request = request;
	}

	async login() {
		const response = await this.request.post('/api/login', { form: { username: 'admin', password: 'admin' } });
		if (!response.ok()) throw new Error(`Admin login failed: ${response.status()}`);
		await this.call('GET', '/api/me');
	}

	async call(method, path, options = {}) {
		const { cookies } = await this.request.storageState();
		const token = cookies.find((cookie) => cookie.name === 'XSRF-TOKEN')?.value;
		const response = await this.request.fetch(path, { method, headers: token ? { 'X-XSRF-TOKEN': token } : {}, ...options });
		const text = await response.text();
		if (!response.ok()) throw new Error(`${method} ${path}: ${response.status()} ${text}`);
		return text ? JSON.parse(text) : null;
	}

	upload(file, name, groupName) {
		return this.call('POST', '/api/import', {
			multipart: { file, autoSort: 'true', createSubDir: 'true', subDirName: name, ...(groupName && { groupName }) },
		});
	}

	/** One picture a day from the given date; answers the sequence and its pictures. */
	async sequence(name, date, count, groupName) {
		let directory;
		for (let i = 0; i < count; i++) {
			const day = date.slice(0, 8) + String(Number(date.slice(8)) + i).padStart(2, '0');
			({ directory } = await this.upload(photoFile(photoName(day, i + 1), (i % 6) + 1), name, groupName));
		}
		return { ...directory, images: await this.images(directory.id) };
	}

	images(directoryId) {
		return this.call('GET', `/api/directories/${directoryId}/images`);
	}

	directory(id) {
		return this.call('GET', `/api/directories/${id}`);
	}

	updateImage(id, data) {
		return this.call('PATCH', `/api/images/${id}`, { data });
	}

	updateDirectory(id, data) {
		return this.call('PATCH', `/api/directories/${id}`, { data });
	}

	/** A user of the "public" group; the password is the user name. */
	user(userName, primaryRoleName, primaryGroupName = 'public') {
		return this.call('POST', '/api/users', { data: { userName, longName: userName, password: userName, primaryGroupName, primaryRoleName } });
	}
}

/** Map tiles without the network: OpenStreetMap is never called by these tests. */
export function fakeMapTiles(page) {
	const tile = readFileSync(join(SAMPLES_DIR, '1.jpg'));
	return page.route('https://tile.openstreetmap.org/**', (route) => route.fulfill({ contentType: 'image/jpeg', body: tile }));
}

export const test = base.extend({
	api: async ({ playwright, baseURL }, use) => {
		const request = await playwright.request.newContext({ baseURL });
		const api = new Api(request);
		await api.login();
		await use(api);
		await request.dispose();
	},

	// Every journey also fails on an error in the page's own code. (Chrome's
	// "Failed to load resource" lines are plain HTTP refusals, which some
	// journeys provoke on purpose.)
	page: async ({ page }, use) => {
		const errors = [];
		page.on('pageerror', (error) => errors.push(String(error)));
		page.on('console', (message) => {
			if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text());
		});
		await use(page);
		expect(errors, 'errors in the page').toEqual([]);
	},
});

/** Waits until a picture is really displayed, not only present in the page. */
export async function expectPicture(locator, name) {
	await expect(locator).toHaveAttribute('alt', name);
	await expect.poll(() => locator.evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
}
