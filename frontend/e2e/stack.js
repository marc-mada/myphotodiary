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

import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, openSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
import { BACKEND_PORT, FRONTEND_PORT, SAMPLES_DIR, WORK_DIR } from './settings.js';

// The whole application, for the journey tests only (playwright.config.js
// starts and stops it).

const backendDir = fileURLToPath(new URL('../../backend/', import.meta.url));

rmSync(WORK_DIR, { recursive: true, force: true });
mkdirSync(SAMPLES_DIR, { recursive: true });

// Generated pictures only, never a real photo: a flat colour each, and one
// short H.264 test pattern.
const ffmpeg = process.env.MPD_FFMPEG_PATH || 'ffmpeg';
['red', 'green', 'blue', 'orange', 'purple', 'teal'].forEach((color, index) => {
	execFileSync(ffmpeg, ['-v', 'error', '-f', 'lavfi', '-i', `color=${color}:size=900x600`, '-frames:v', '1', join(SAMPLES_DIR, `${index + 1}.jpg`)]);
});
execFileSync(ffmpeg, ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=320x240:rate=25:duration=2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', join(SAMPLES_DIR, 'clip.mp4')]);

const log = openSync(join(WORK_DIR, 'backend.log'), 'w');
const backend = spawn('mvn', ['-q', 'spring-boot:run'], {
	cwd: backendDir,
	stdio: ['ignore', log, log],
	env: {
		...process.env,
		SERVER_PORT: String(BACKEND_PORT),
		MPD_DB_PATH: join(WORK_DIR, 'db'),
		MPD_STORAGE_ROOT: join(WORK_DIR, 'images'),
		MPD_STAGING_ROOT: join(WORK_DIR, 'staging'),
		MPD_BACKUP_ROOT: join(WORK_DIR, 'backups'),
		MPD_BACKUP_ENABLED: 'false',
		MPD_INITIAL_ADMIN_PASSWORD: '',
		MPD_SECRETS_FILE: '',
	},
});
backend.on('exit', (code) => process.exit(code ?? 1));

const outDir = join(WORK_DIR, 'frontend');
await build({ logLevel: 'error', build: { outDir, emptyOutDir: true } });
await preview({
	build: { outDir },
	preview: {
		host: 'localhost',
		port: FRONTEND_PORT,
		strictPort: true,
		https: false,
		proxy: { '/api': `http://localhost:${BACKEND_PORT}` },
	},
});
