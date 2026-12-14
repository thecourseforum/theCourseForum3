-- Custom data migration (drizzle-kit generate --custom), run before 0005 adds
-- the unique index on visible reviews per (user, course, instructor).
--
-- Legacy data already has users with several visible reviews of the same
-- course-instructor, which would stop the index from being built. Keep each
-- user's newest visible review per pair and hide the rest. Nothing is deleted.
UPDATE "review" SET "hidden" = true
WHERE "id" IN (
    SELECT "id" FROM (
        SELECT "id", row_number() OVER (
            PARTITION BY "user_id", "course_id", "instructor_id"
            ORDER BY "created" DESC, "id" DESC
        ) AS rn
        FROM "review"
        WHERE "hidden" = false
          AND "user_id" IS NOT NULL
          AND "course_id" IS NOT NULL
          AND "instructor_id" IS NOT NULL
    ) ranked
    WHERE rn > 1
);
