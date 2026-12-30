-- Personal favorites (30/12/2026, explicit ask): the pictures a user marked
-- with a heart. Stored per account rather than in one browser, so they are
-- the same on every device and can be shared (SharedSearchService). A row
-- goes away with its user or its picture.
-- Portable SQL (HSQLDB/PostgreSQL).
CREATE TABLE favorite (
    user_name VARCHAR(255) NOT NULL REFERENCES app_user (user_name) ON DELETE CASCADE,
    image_id  BIGINT       NOT NULL REFERENCES image (id) ON DELETE CASCADE,
    added_at  TIMESTAMP    NOT NULL,
    PRIMARY KEY (user_name, image_id)
);
