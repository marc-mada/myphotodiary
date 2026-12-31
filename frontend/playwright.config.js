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

import { defineConfig, devices } from '@playwright/test';
import { FRONTEND_URL } from './e2e/settings.js';

// User-journey tests in a real browser (`npm run test:e2e`): e2e/stack.js
// starts a throwaway backend (empty database and photo folder in the system's
// temporary directory) and the production build of this frontend, on ports of
// their own - a development server or database running next to it is never
// touched. Uses the installed Google Chrome: no browser download, and
// (unlike Chromium) it can play H.264.
export default defineConfig({
	testDir: './e2e',
	outputDir: './test-results',
	timeout: 30_000,
	expect: { timeout: 8_000 },
	fullyParallel: true,
	workers: 4,
	reporter: [['list']],
	webServer: {
		command: 'node e2e/stack.js',
		url: `${FRONTEND_URL}/api/version`,
		timeout: 180_000,
		stdout: 'ignore',
		stderr: 'pipe',
	},
	use: {
		baseURL: FRONTEND_URL,
		channel: 'chrome',
		locale: 'en-US',
		timezoneId: 'Europe/Paris',
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure',
	},
	projects: [
		{
			name: 'classic-desktop',
			testMatch: 'classic-desktop.spec.js',
			use: { viewport: { width: 1400, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] },
		},
		{
			name: 'classic-mobile',
			testMatch: 'classic-mobile.spec.js',
			use: { ...devices['Pixel 7'] },
		},
		{
			name: 'gallery3-desktop',
			testMatch: 'gallery3-desktop.spec.js',
			use: { viewport: { width: 1400, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] },
		},
		{
			name: 'gallery3-mobile',
			testMatch: 'gallery3-mobile.spec.js',
			use: { ...devices['Pixel 7'] },
		},
	],
});
