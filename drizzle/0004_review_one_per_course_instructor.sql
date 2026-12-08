-- One visible review per user per course-instructor, for reviews created
-- from now on.
--
-- The app checked for an existing review and then inserted in two separate
-- steps, so a quick double submit could store two reviews (issue #34). This
-- unique index makes the database reject the second one.
--
-- Existing reviews are left exactly as they are: the legacy data already has
-- users with several reviews of the same pair, so the index only covers rows
-- created after this migration runs. The cutoff is fixed when the migration
-- runs, so it is built with dynamic SQL. Nothing in the review table is
-- updated or deleted. Rerunning the file keeps the existing index and its
-- original cutoff.
DO $$
BEGIN
    EXECUTE format(
        'CREATE UNIQUE INDEX IF NOT EXISTS review_user_course_instructor_new_uniq '
        'ON review (user_id, course_id, instructor_id) '
        'WHERE hidden = false AND created > %L::timestamptz',
        now()
    );
END
$$;
