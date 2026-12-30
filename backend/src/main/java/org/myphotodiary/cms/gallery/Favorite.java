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

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

/**
 * One picture a user marked with a heart (30/12/2026, V21). Plain ids rather
 * than associations: rows disappear through the foreign keys' own cascade,
 * without Hibernate having to know about it when a picture is deleted.
 */
@Entity
@Table(name = "favorite")
@IdClass(Favorite.Key.class)
public class Favorite {

	@Id
	@Column(name = "user_name")
	private String userName;

	@Id
	@Column(name = "image_id")
	private Long imageId;

	@Column(name = "added_at", nullable = false)
	private LocalDateTime addedAt;

	protected Favorite() {
		// JPA
	}

	public Favorite(String userName, Long imageId, LocalDateTime addedAt) {
		this.userName = userName;
		this.imageId = imageId;
		this.addedAt = addedAt;
	}

	public Long getImageId() {
		return imageId;
	}

	/** Composite key - a class, not a record: Hibernate instantiates it reflectively. */
	public static class Key implements Serializable {

		private static final long serialVersionUID = 1L;

		private String userName;
		private Long imageId;

		public Key() {
		}

		public Key(String userName, Long imageId) {
			this.userName = userName;
			this.imageId = imageId;
		}

		@Override
		public boolean equals(Object other) {
			return other instanceof Key key && Objects.equals(userName, key.userName) && Objects.equals(imageId, key.imageId);
		}

		@Override
		public int hashCode() {
			return Objects.hash(userName, imageId);
		}
	}
}
