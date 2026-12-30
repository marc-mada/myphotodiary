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

import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const BACKEND_PORT = 18080;
export const FRONTEND_PORT = 15183;
export const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;

/** Everything a run writes; emptied at the start of each run. */
export const WORK_DIR = join(tmpdir(), 'myphotodiary-e2e');
export const SAMPLES_DIR = join(WORK_DIR, 'samples');
