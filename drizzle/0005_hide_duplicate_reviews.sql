-- Custom data migration (drizzle-kit generate --custom), run before 0006 adds
-- the unique index on visible reviews per (user, course, instructor).
--
-- Legacy data already has users with several visible reviews of the same
-- course-instructor, which would stop the index from being built.
--
-- 1. tcf2's review drive saved reviews from people without accounts under one
--    shared "reviewdrive" account, so they are most likely from different
--    students. Detach them from that account (user_id = null). The unique
--    index ignores null user_id, so none of them are hidden. Future review
--    drives can insert with user_id = null the same way.
UPDATE "review" SET "user_id" = NULL
WHERE "user_id" IN (SELECT "id" FROM "users" WHERE "username" = 'reviewdrive');

-- 2. For every other user, keep one visible review per course-instructor: the
--    newest one that has text, or the newest one if none have text. Hide the
--    rest. Nothing is deleted.
UPDATE "review" SET "hidden" = true
WHERE "id" IN (
    SELECT "id" FROM (
        SELECT "id", row_number() OVER (
            PARTITION BY "user_id", "course_id", "instructor_id"
            ORDER BY (btrim("text") <> '') DESC, "created" DESC, "id" DESC
        ) AS rn
        FROM "review"
        WHERE "hidden" = false
          AND "user_id" IS NOT NULL
          AND "course_id" IS NOT NULL
          AND "instructor_id" IS NOT NULL
    ) ranked
    WHERE rn > 1
);
