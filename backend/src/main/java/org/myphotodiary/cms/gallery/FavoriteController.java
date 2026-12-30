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

package org.myphotodiary.cms.gallery;

import java.time.LocalDateTime;
import java.util.List;

import org.myphotodiary.cms.gallery.dto.SearchShareResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * The signed-in user's own favorites (30/12/2026, explicit ask). Personal:
 * any role may keep some, nobody else sees them, and a heart says nothing
 * about the picture itself (unlike its star rating, which everybody sees).
 */
@RestController
public class FavoriteController {

	private final FavoriteRepository favoriteRepository;
	private final GalleryService galleryService;
	private final SharedSearchService sharedSearchService;

	public FavoriteController(FavoriteRepository favoriteRepository, GalleryService galleryService, SharedSearchService sharedSearchService) {
		this.favoriteRepository = favoriteRepository;
		this.galleryService = galleryService;
		this.sharedSearchService = sharedSearchService;
	}

	/** Picture ids, most recently added first. The pictures themselves come from /api/mobile/selection, which checks access. */
	@GetMapping("/api/me/favorites")
	public List<Long> favorites(Authentication authentication) {
		return favoriteRepository.findImageIds(authentication.getName());
	}

	/** Idempotent: an existing favorite keeps its place. */
	@PutMapping("/api/me/favorites/{imageId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void add(Authentication authentication, @PathVariable Long imageId) {
		galleryService.requireReadableImage(authentication, imageId);
		if (!favoriteRepository.existsById(new Favorite.Key(authentication.getName(), imageId))) {
			favoriteRepository.save(new Favorite(authentication.getName(), imageId, LocalDateTime.now()));
		}
	}

	/** No access check: a picture the user can no longer see can still be dropped from their own list. */
	@DeleteMapping("/api/me/favorites/{imageId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Transactional
	public void remove(Authentication authentication, @PathVariable Long imageId) {
		favoriteRepository.deleteById(new Favorite.Key(authentication.getName(), imageId));
	}

	/** Shares the user's favorites - those of one sequence, or all of them without {@code directoryId}. */
	@PostMapping("/api/me/favorites/share")
	public SearchShareResponse share(Authentication authentication, @RequestParam(required = false) Long directoryId) {
		return sharedSearchService.shareFavorites(authentication, directoryId);
	}
}
