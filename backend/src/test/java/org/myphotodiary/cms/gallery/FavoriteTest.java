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

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Path;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.myphotodiary.cms.gallery.dto.CreateDirectoryRequest;
import org.myphotodiary.cms.gallery.dto.PublicImageResponse;
import org.myphotodiary.cms.gallery.dto.SearchShareResponse;
import org.myphotodiary.cms.user.UserService;
import org.myphotodiary.cms.user.dto.CreateUserRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;

/** Personal favorites (30/12/2026, V21): per user, access-checked, gone with the picture or the user, shareable. */
@SpringBootTest
@Transactional
class FavoriteTest {

	@TempDir
	static Path storageRoot;

	@DynamicPropertySource
	static void storageRoot(DynamicPropertyRegistry registry) {
		registry.add("storage.root", () -> storageRoot.toString());
	}

	@Autowired
	private FavoriteController favoriteController;
	@Autowired
	private ShareController shareController;
	@Autowired
	private GalleryService galleryService;
	@Autowired
	private UserService userService;
	@Autowired
	private EntityManager entityManager;

	private Authentication writer;
	private Authentication reader;
	private Authentication stranger;
	private Long directoryId;
	private Long otherDirectoryId;

	@BeforeEach
	void setUp() {
		String group = "fav-family";
		writer = user("fav-admin", group, "ADMIN");
		reader = user("fav-reader", group, "READER");
		stranger = user("fav-stranger", "fav-other", "READER");
		String unique = Long.toString(System.nanoTime(), 36);
		directoryId = galleryService.createDirectory(writer, new CreateDirectoryRequest("2026/08/a" + unique, group)).id();
		otherDirectoryId = galleryService.createDirectory(writer, new CreateDirectoryRequest("2026/08/b" + unique, group)).id();
	}

	@Test
	void favoritesArePersonal_mostRecentFirst_andAddingTwiceIsHarmless() throws IOException {
		Long a = upload(directoryId, "a.jpg");
		Long b = upload(directoryId, "b.jpg");

		favoriteController.add(reader, a);
		favoriteController.add(reader, b);
		favoriteController.add(reader, a);
		detach();

		assertThat(favoriteController.favorites(reader)).containsExactly(b, a);
		assertThat(favoriteController.favorites(writer)).isEmpty();

		favoriteController.remove(reader, b);
		favoriteController.remove(reader, b);
		assertThat(favoriteController.favorites(reader)).containsExactly(a);
	}

	@Test
	void aPictureTheUserCannotReadIsRefused() throws IOException {
		Long a = upload(directoryId, "a.jpg");

		assertThatThrownBy(() -> favoriteController.add(stranger, a)).isInstanceOf(AccessDeniedException.class);
		assertThat(favoriteController.favorites(stranger)).isEmpty();
	}

	@Test
	void favoritesDisappearWithTheirPictureAndTheirUser() throws IOException {
		Long a = upload(directoryId, "a.jpg");
		Long b = upload(directoryId, "b.jpg");
		favoriteController.add(reader, a);
		favoriteController.add(reader, b);
		detach();

		galleryService.deleteImage(writer, a);
		detach();
		assertThat(favoriteController.favorites(reader)).containsExactly(b);

		userService.deleteUser("fav-reader");
		detach();
		assertThat(favoriteController.favorites(reader)).isEmpty();
	}

	@Test
	void shareCoversOneSequenceOrAllFavorites_andStaysFrozen() throws IOException {
		Long a = upload(directoryId, "a.jpg");
		upload(directoryId, "not-a-favorite.jpg");
		Long elsewhere = upload(otherDirectoryId, "c.jpg");
		favoriteController.add(reader, a);
		favoriteController.add(reader, elsewhere);
		detach();

		SearchShareResponse sequence = favoriteController.share(reader, directoryId);
		SearchShareResponse all = favoriteController.share(reader, null);
		favoriteController.remove(reader, a);

		assertThat(shareController.publicSearchShare(sequence.id(), sequence.token()).images())
				.extracting(PublicImageResponse::id).containsExactly(a);
		assertThat(shareController.publicSearchShare(all.id(), all.token()).images())
				.extracting(PublicImageResponse::id).containsExactly(elsewhere, a);
	}

	@Test
	void shareLeavesOutPicturesTheUserCanNoLongerRead_andRefusesAnEmptyList() throws IOException {
		Long a = upload(directoryId, "a.jpg");
		// A favorite kept from before the user lost access to the group.
		entityManager.persist(new Favorite("fav-stranger", a, java.time.LocalDateTime.now()));
		detach();

		assertThatThrownBy(() -> favoriteController.share(stranger, null)).isInstanceOf(IllegalArgumentException.class);
		assertThatThrownBy(() -> favoriteController.share(stranger, directoryId)).isInstanceOf(AccessDeniedException.class);
		assertThatThrownBy(() -> favoriteController.share(reader, directoryId)).isInstanceOf(IllegalArgumentException.class);
	}

	private Authentication user(String name, String group, String role) {
		userService.createUser(new CreateUserRequest(name, name, "x", group, role));
		return new UsernamePasswordAuthenticationToken(name, null);
	}

	private void detach() {
		entityManager.flush();
		entityManager.clear();
	}

	private Long upload(Long directory, String name) throws IOException {
		ByteArrayOutputStream out = new ByteArrayOutputStream();
		ImageIO.write(new BufferedImage(64, 48, BufferedImage.TYPE_INT_RGB), "jpg", out);
		return galleryService.uploadImage(writer, directory, new MockMultipartFile("file", name, "image/jpeg", out.toByteArray())).id();
	}
}
