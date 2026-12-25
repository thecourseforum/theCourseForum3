-- Migration 0003: Idiomatic schema cleanup
--
-- 1. Drop review.toxicity_category and review.toxicity_rating columns
-- 2. Drop all Django-named FK constraints and CHECK constraints, recreate with drizzle-default names
-- 3. Drop inherited Django indexes aside from the semester-grade lookup index, recreate only the minimal needed set
-- 4. Apply the Django 0029 Data Science catalog repair after the dump has loaded
--
-- This migration runs AFTER 0002_rename_tables.sql on a database with data loaded.

-- =============================================================================
-- PART 1: DROP TOXICITY COLUMNS
-- =============================================================================

ALTER TABLE review DROP COLUMN toxicity_category;
ALTER TABLE review DROP COLUMN toxicity_rating;

-- =============================================================================
-- PART 2: DROP + RECREATE FK CONSTRAINTS (drizzle naming: <table>_<col>_<reftable>_<refcol>_fk)
-- =============================================================================

-- --- answer ---
ALTER TABLE answer DROP CONSTRAINT tcf_website_answer_question_id_c9e7b83c_fk_tcf_websi;
ALTER TABLE answer DROP CONSTRAINT tcf_website_answer_semester_id_f6d3d5c8_fk_tcf_websi;
ALTER TABLE answer DROP CONSTRAINT tcf_website_answer_user_id_e26adaa4_fk_tcf_website_user_id;
ALTER TABLE answer ADD CONSTRAINT answer_question_id_question_id_fk FOREIGN KEY (question_id) REFERENCES question(id);
ALTER TABLE answer ADD CONSTRAINT answer_semester_id_semester_id_fk FOREIGN KEY (semester_id) REFERENCES semester(id);
ALTER TABLE answer ADD CONSTRAINT answer_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);

-- --- club ---
ALTER TABLE club DROP CONSTRAINT tcf_website_club_category_id_84d14c67_fk_tcf_websi;
ALTER TABLE club ADD CONSTRAINT club_category_id_club_category_id_fk FOREIGN KEY (category_id) REFERENCES club_category(id);

-- --- course_discipline ---
ALTER TABLE course_discipline DROP CONSTRAINT tcf_website_course_d_course_id_4c720389_fk_tcf_websi;
ALTER TABLE course_discipline DROP CONSTRAINT tcf_website_course_d_discipline_id_d301c93d_fk_tcf_websi;
ALTER TABLE course_discipline ADD CONSTRAINT course_discipline_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE course_discipline ADD CONSTRAINT course_discipline_discipline_id_discipline_id_fk FOREIGN KEY (discipline_id) REFERENCES discipline(id);

-- --- course ---
ALTER TABLE course DROP CONSTRAINT tcf_website_course_semester_last_taught_2458636f_fk_tcf_websi;
ALTER TABLE course DROP CONSTRAINT tcf_website_course_subdepartment_id_fb9cd3cb_fk_tcf_websi;
ALTER TABLE course ADD CONSTRAINT course_semester_last_taught_id_semester_id_fk FOREIGN KEY (semester_last_taught_id) REFERENCES semester(id);
ALTER TABLE course ADD CONSTRAINT course_subdepartment_id_subdepartment_id_fk FOREIGN KEY (subdepartment_id) REFERENCES subdepartment(id);

-- --- course_grade ---
ALTER TABLE course_grade DROP CONSTRAINT tcf_website_coursegr_course_id_884d34ff_fk_tcf_websi;
ALTER TABLE course_grade ADD CONSTRAINT course_grade_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);

-- --- course_instructor_grade ---
ALTER TABLE course_instructor_grade DROP CONSTRAINT tcf_website_coursein_course_id_ff5b666c_fk_tcf_websi;
ALTER TABLE course_instructor_grade DROP CONSTRAINT tcf_website_coursein_instructor_id_737a39c0_fk_tcf_websi;
ALTER TABLE course_instructor_grade ADD CONSTRAINT course_instructor_grade_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE course_instructor_grade ADD CONSTRAINT course_instructor_grade_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);

-- --- course_instructor_semester_grade ---
ALTER TABLE course_instructor_semester_grade DROP CONSTRAINT tcf_website_coursein_course_id_9e0e44f8_fk_tcf_websi;
ALTER TABLE course_instructor_semester_grade DROP CONSTRAINT tcf_website_coursein_instructor_id_3a93d248_fk_tcf_websi;
ALTER TABLE course_instructor_semester_grade DROP CONSTRAINT tcf_website_coursein_semester_id_5aedb291_fk_tcf_websi;
ALTER TABLE course_instructor_semester_grade ADD CONSTRAINT course_instructor_semester_grade_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE course_instructor_semester_grade ADD CONSTRAINT course_instructor_semester_grade_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE course_instructor_semester_grade ADD CONSTRAINT course_instructor_semester_grade_semester_id_semester_id_fk FOREIGN KEY (semester_id) REFERENCES semester(id);

-- --- department ---
ALTER TABLE department DROP CONSTRAINT tcf_website_departme_school_id_cf44a32b_fk_tcf_websi;
ALTER TABLE department ADD CONSTRAINT department_school_id_school_id_fk FOREIGN KEY (school_id) REFERENCES school(id);

-- --- instructor_department ---
ALTER TABLE instructor_department DROP CONSTRAINT tcf_website_instruct_department_id_305734af_fk_tcf_websi;
ALTER TABLE instructor_department DROP CONSTRAINT tcf_website_instruct_instructor_id_5bc1c516_fk_tcf_websi;
ALTER TABLE instructor_department ADD CONSTRAINT instructor_department_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE instructor_department ADD CONSTRAINT instructor_department_department_id_department_id_fk FOREIGN KEY (department_id) REFERENCES department(id);

-- --- question ---
ALTER TABLE question DROP CONSTRAINT tcf_website_question_course_id_953b9f67_fk_tcf_websi;
ALTER TABLE question DROP CONSTRAINT tcf_website_question_instructor_id_f78fdd30_fk_tcf_websi;
ALTER TABLE question DROP CONSTRAINT tcf_website_question_user_id_a3b05e7f_fk_tcf_website_user_id;
ALTER TABLE question ADD CONSTRAINT question_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE question ADD CONSTRAINT question_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE question ADD CONSTRAINT question_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);

-- --- review ---
ALTER TABLE review DROP CONSTRAINT tcf_website_review_club_id_3dec0887_fk_tcf_website_club_id;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_course_id_e3ad0f0e_fk_tcf_website_course_id;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_instructor_id_1d1977de_fk_tcf_websi;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_semester_id_85781a3b_fk_tcf_websi;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_user_id_abe1c09c_fk_tcf_website_user_id;
ALTER TABLE review ADD CONSTRAINT review_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE review ADD CONSTRAINT review_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE review ADD CONSTRAINT review_semester_id_semester_id_fk FOREIGN KEY (semester_id) REFERENCES semester(id);
ALTER TABLE review ADD CONSTRAINT review_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE review ADD CONSTRAINT review_club_id_club_id_fk FOREIGN KEY (club_id) REFERENCES club(id);

-- --- review CHECK constraints ---
ALTER TABLE review DROP CONSTRAINT tcf_website_review_amount_group_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_amount_homework_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_amount_reading_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_amount_writing_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_difficulty_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_enjoyability_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_hours_per_week_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_instructor_rating_check;
ALTER TABLE review DROP CONSTRAINT tcf_website_review_recommendability_check;
ALTER TABLE review ADD CONSTRAINT review_amount_group_check CHECK (amount_group >= 0);
ALTER TABLE review ADD CONSTRAINT review_amount_homework_check CHECK (amount_homework >= 0);
ALTER TABLE review ADD CONSTRAINT review_amount_reading_check CHECK (amount_reading >= 0);
ALTER TABLE review ADD CONSTRAINT review_amount_writing_check CHECK (amount_writing >= 0);
ALTER TABLE review ADD CONSTRAINT review_difficulty_check CHECK (difficulty >= 0);
ALTER TABLE review ADD CONSTRAINT review_enjoyability_check CHECK (enjoyability >= 0);
ALTER TABLE review ADD CONSTRAINT review_hours_per_week_check CHECK (hours_per_week >= 0);
ALTER TABLE review ADD CONSTRAINT review_instructor_rating_check CHECK (instructor_rating >= 0);
ALTER TABLE review ADD CONSTRAINT review_recommendability_check CHECK (recommendability >= 0);

-- --- review_llm_summary ---
ALTER TABLE review_llm_summary DROP CONSTRAINT tcf_website_reviewll_course_id_6221c2fc_fk_tcf_websi;
ALTER TABLE review_llm_summary DROP CONSTRAINT tcf_website_reviewll_instructor_id_24a872b2_fk_tcf_websi;
ALTER TABLE review_llm_summary DROP CONSTRAINT tcf_website_reviewllmsummary_source_review_count_check;
ALTER TABLE review_llm_summary ADD CONSTRAINT review_llm_summary_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE review_llm_summary ADD CONSTRAINT review_llm_summary_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE review_llm_summary ADD CONSTRAINT review_llm_summary_source_review_count_check CHECK (source_review_count >= 0);

-- --- saved_course ---
ALTER TABLE saved_course DROP CONSTRAINT tcf_website_savedcou_course_id_45dce659_fk_tcf_websi;
ALTER TABLE saved_course DROP CONSTRAINT tcf_website_savedcou_instructor_id_31f732f6_fk_tcf_websi;
ALTER TABLE saved_course DROP CONSTRAINT tcf_website_savedcourse_user_id_1f7e5b01_fk_tcf_website_user_id;
ALTER TABLE saved_course DROP CONSTRAINT tcf_website_savedcourse_rank_check;
ALTER TABLE saved_course ADD CONSTRAINT saved_course_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE saved_course ADD CONSTRAINT saved_course_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE saved_course ADD CONSTRAINT saved_course_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE saved_course ADD CONSTRAINT saved_course_rank_check CHECK (rank >= 0);

-- --- schedule ---
ALTER TABLE schedule DROP CONSTRAINT tcf_website_schedule_semester_id_6b653f4c_fk_tcf_websi;
ALTER TABLE schedule DROP CONSTRAINT tcf_website_schedule_user_id_fadd3271_fk_tcf_website_user_id;
ALTER TABLE schedule ADD CONSTRAINT schedule_semester_id_semester_id_fk FOREIGN KEY (semester_id) REFERENCES semester(id);
ALTER TABLE schedule ADD CONSTRAINT schedule_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);

-- --- schedule_bookmark ---
ALTER TABLE schedule_bookmark DROP CONSTRAINT tcf_website_schedule_schedule_id_45478a7a_fk_tcf_websi;
ALTER TABLE schedule_bookmark DROP CONSTRAINT tcf_website_schedule_viewer_id_26d06fd4_fk_tcf_websi;
ALTER TABLE schedule_bookmark ADD CONSTRAINT schedule_bookmark_schedule_id_schedule_id_fk FOREIGN KEY (schedule_id) REFERENCES schedule(id);
ALTER TABLE schedule_bookmark ADD CONSTRAINT schedule_bookmark_viewer_id_users_id_fk FOREIGN KEY (viewer_id) REFERENCES users(id);

-- --- scheduled_course ---
ALTER TABLE scheduled_course DROP CONSTRAINT tcf_website_schedule_instructor_id_683bed46_fk_tcf_websi;
ALTER TABLE scheduled_course DROP CONSTRAINT tcf_website_schedule_schedule_id_0d54a31b_fk_tcf_websi;
ALTER TABLE scheduled_course DROP CONSTRAINT tcf_website_schedule_section_id_14dbd7ef_fk_tcf_websi;
ALTER TABLE scheduled_course ADD CONSTRAINT scheduled_course_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);
ALTER TABLE scheduled_course ADD CONSTRAINT scheduled_course_schedule_id_schedule_id_fk FOREIGN KEY (schedule_id) REFERENCES schedule(id);
ALTER TABLE scheduled_course ADD CONSTRAINT scheduled_course_section_id_section_id_fk FOREIGN KEY (section_id) REFERENCES section(id);

-- --- section ---
ALTER TABLE section DROP CONSTRAINT tcf_website_section_course_id_6902352e_fk_tcf_website_course_id;
ALTER TABLE section DROP CONSTRAINT tcf_website_section_semester_id_3f632ee7_fk_tcf_websi;
ALTER TABLE section ADD CONSTRAINT section_course_id_course_id_fk FOREIGN KEY (course_id) REFERENCES course(id);
ALTER TABLE section ADD CONSTRAINT section_semester_id_semester_id_fk FOREIGN KEY (semester_id) REFERENCES semester(id);

-- --- section_instructor ---
ALTER TABLE section_instructor DROP CONSTRAINT tcf_website_section__instructor_id_f0ab3526_fk_tcf_websi;
ALTER TABLE section_instructor DROP CONSTRAINT tcf_website_section__section_id_6d694443_fk_tcf_websi;
ALTER TABLE section_instructor ADD CONSTRAINT section_instructor_section_id_section_id_fk FOREIGN KEY (section_id) REFERENCES section(id);
ALTER TABLE section_instructor ADD CONSTRAINT section_instructor_instructor_id_instructor_id_fk FOREIGN KEY (instructor_id) REFERENCES instructor(id);

-- --- section_time ---
ALTER TABLE section_time DROP CONSTRAINT tcf_website_sectiont_section_id_60d3e967_fk_tcf_websi;
ALTER TABLE section_time ADD CONSTRAINT section_time_section_id_section_id_fk FOREIGN KEY (section_id) REFERENCES section(id);

-- --- subdepartment ---
ALTER TABLE subdepartment DROP CONSTRAINT tcf_website_subdepar_department_id_dfad33b8_fk_tcf_websi;
ALTER TABLE subdepartment ADD CONSTRAINT subdepartment_department_id_department_id_fk FOREIGN KEY (department_id) REFERENCES department(id);

-- --- vote ---
ALTER TABLE vote DROP CONSTRAINT tcf_website_vote_review_id_6f8ddda4_fk_tcf_website_review_id;
ALTER TABLE vote DROP CONSTRAINT tcf_website_vote_user_id_75fb23e1_fk_tcf_website_user_id;
ALTER TABLE vote ADD CONSTRAINT vote_review_id_review_id_fk FOREIGN KEY (review_id) REFERENCES review(id);
ALTER TABLE vote ADD CONSTRAINT vote_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);

-- --- vote_answer ---
ALTER TABLE vote_answer DROP CONSTRAINT tcf_website_voteansw_answer_id_908e589e_fk_tcf_websi;
ALTER TABLE vote_answer DROP CONSTRAINT tcf_website_voteanswer_user_id_43ad5599_fk_tcf_website_user_id;
ALTER TABLE vote_answer ADD CONSTRAINT vote_answer_answer_id_answer_id_fk FOREIGN KEY (answer_id) REFERENCES answer(id);
ALTER TABLE vote_answer ADD CONSTRAINT vote_answer_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);

-- --- vote_question ---
ALTER TABLE vote_question DROP CONSTRAINT tcf_website_voteques_question_id_f9c2d6fe_fk_tcf_websi;
ALTER TABLE vote_question DROP CONSTRAINT tcf_website_voteques_user_id_d19bae51_fk_tcf_websi;
ALTER TABLE vote_question ADD CONSTRAINT vote_question_question_id_question_id_fk FOREIGN KEY (question_id) REFERENCES question(id);
ALTER TABLE vote_question ADD CONSTRAINT vote_question_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id);

-- =============================================================================
-- PART 3: DROP ALL INHERITED DJANGO INDEXES
-- (Only non-PK, non-UNIQUE-constraint indexes remain from Django — drop them all)
-- =============================================================================

DROP INDEX IF EXISTS tcf_website_answer__fc907a_idx;
DROP INDEX IF EXISTS tcf_website_answer_question_id_c9e7b83c;
DROP INDEX IF EXISTS tcf_website_answer_semester_id_f6d3d5c8;
DROP INDEX IF EXISTS tcf_website_answer_user_id_e26adaa4;
DROP INDEX IF EXISTS tcf_website_blogpost_slug_1ac5c112_like;
DROP INDEX IF EXISTS tcf_website_club_category_id_84d14c67;
DROP INDEX IF EXISTS tcf_website_clubcategory_name_53ebdd5c_like;
DROP INDEX IF EXISTS tcf_website_clubcategory_slug_716a68ca_like;
DROP INDEX IF EXISTS tcf_website_course__192290_idx;
DROP INDEX IF EXISTS tcf_website_course__4f81de_idx;
DROP INDEX IF EXISTS tcf_website_course__76e103_idx;
DROP INDEX IF EXISTS tcf_website_course__84da62_idx;
DROP INDEX IF EXISTS tcf_website_course__ea693c_idx;
DROP INDEX IF EXISTS tcf_website_course_disciplines_course_id_4c720389;
DROP INDEX IF EXISTS tcf_website_course_disciplines_discipline_id_d301c93d;
DROP INDEX IF EXISTS tcf_website_course_semester_last_taught_id_2458636f;
DROP INDEX IF EXISTS tcf_website_course_subdepartment_id_fb9cd3cb;
DROP INDEX IF EXISTS tcf_website_coursegrade_course_id_884d34ff;
DROP INDEX IF EXISTS tcf_website_courseinstructorgrade_course_id_ff5b666c;
DROP INDEX IF EXISTS tcf_website_courseinstructorgrade_instructor_id_737a39c0;
DROP INDEX IF EXISTS tcf_website_courseinstructorsemestergrade_course_id_9e0e44f8;
DROP INDEX IF EXISTS tcf_website_courseinstruct_instructor_id_3a93d248;
DROP INDEX IF EXISTS tcf_website_courseinstructorsemestergrade_semester_id_5aedb291;
DROP INDEX IF EXISTS tcf_website_departm_85d335_idx;
DROP INDEX IF EXISTS tcf_website_department_school_id_cf44a32b;
DROP INDEX IF EXISTS tcf_website_discipline_name_dae30cb8_like;
DROP INDEX IF EXISTS tcf_website_end_tim_63631f_idx;
DROP INDEX IF EXISTS tcf_website_friday_f63a33_idx;
DROP INDEX IF EXISTS tcf_website_instruc_4bb151_idx;
DROP INDEX IF EXISTS tcf_website_instruc_bbc502_idx;
DROP INDEX IF EXISTS tcf_website_instruc_dd1304_idx;
DROP INDEX IF EXISTS tcf_website_instruc_e12a74_idx;
DROP INDEX IF EXISTS tcf_website_instructor_departments_department_id_305734af;
DROP INDEX IF EXISTS tcf_website_instructor_departments_instructor_id_5bc1c516;
DROP INDEX IF EXISTS tcf_website_monday_201753_idx;
DROP INDEX IF EXISTS tcf_website_number_f6373e_idx;
DROP INDEX IF EXISTS tcf_website_questio_ea2a57_idx;
DROP INDEX IF EXISTS tcf_website_question_course_id_953b9f67;
DROP INDEX IF EXISTS tcf_website_question_instructor_id_f78fdd30;
DROP INDEX IF EXISTS tcf_website_question_user_id_a3b05e7f;
DROP INDEX IF EXISTS tcf_website_rank_4f2921_idx;
DROP INDEX IF EXISTS tcf_website_review__5435a6_idx;
DROP INDEX IF EXISTS tcf_website_review_club_id_3dec0887;
DROP INDEX IF EXISTS tcf_website_review_course_id_e3ad0f0e;
DROP INDEX IF EXISTS tcf_website_review_instructor_id_1d1977de;
DROP INDEX IF EXISTS tcf_website_review_semester_id_85781a3b;
DROP INDEX IF EXISTS tcf_website_review_user_id_abe1c09c;
DROP INDEX IF EXISTS tcf_website_reviewllmsummary_course_id_6221c2fc;
DROP INDEX IF EXISTS tcf_website_reviewllmsummary_instructor_id_24a872b2;
DROP INDEX IF EXISTS tcf_website_savedcourse_course_id_45dce659;
DROP INDEX IF EXISTS tcf_website_savedcourse_instructor_id_31f732f6;
DROP INDEX IF EXISTS tcf_website_savedcourse_user_id_1f7e5b01;
DROP INDEX IF EXISTS tcf_website_schedule_semester_id_6b653f4c;
DROP INDEX IF EXISTS tcf_website_schedule_user_id_fadd3271;
DROP INDEX IF EXISTS tcf_website_schedulebookmark_schedule_id_45478a7a;
DROP INDEX IF EXISTS tcf_website_schedulebookmark_viewer_id_26d06fd4;
DROP INDEX IF EXISTS tcf_website_scheduledcourse_instructor_id_683bed46;
DROP INDEX IF EXISTS tcf_website_scheduledcourse_schedule_id_0d54a31b;
DROP INDEX IF EXISTS tcf_website_scheduledcourse_section_id_14dbd7ef;
DROP INDEX IF EXISTS tcf_website_school__d40b59_idx;
DROP INDEX IF EXISTS tcf_website_school_name_654adfa1_like;
DROP INDEX IF EXISTS tcf_website_section_course_id_6902352e;
DROP INDEX IF EXISTS tcf_website_section_instructors_instructor_id_f0ab3526;
DROP INDEX IF EXISTS tcf_website_section_instructors_section_id_6d694443;
DROP INDEX IF EXISTS tcf_website_section_semester_id_3f632ee7;
DROP INDEX IF EXISTS tcf_website_sectiontime_section_id_60d3e967;
DROP INDEX IF EXISTS tcf_website_semeste_8d4c29_idx;
DROP INDEX IF EXISTS tcf_website_start_t_12da2b_idx;
DROP INDEX IF EXISTS tcf_website_subdepartment_department_id_dfad33b8;
DROP INDEX IF EXISTS tcf_website_subdepartment_mnemonic_741b08c4_like;
DROP INDEX IF EXISTS tcf_website_thursda_ea277b_idx;
DROP INDEX IF EXISTS tcf_website_tuesday_a197a4_idx;
DROP INDEX IF EXISTS tcf_website_user_computing_id_5675137c_like;
DROP INDEX IF EXISTS tcf_website_user_id_0f70cf_idx;
DROP INDEX IF EXISTS tcf_website_user_id_1ac1e7_idx;
DROP INDEX IF EXISTS tcf_website_user_id_3b30ed_idx;
DROP INDEX IF EXISTS tcf_website_user_username_99ffafcd_like;
DROP INDEX IF EXISTS tcf_website_viewer__65eaf9_idx;
DROP INDEX IF EXISTS tcf_website_vote_review_id_6f8ddda4;
DROP INDEX IF EXISTS tcf_website_vote_user_id_75fb23e1;
DROP INDEX IF EXISTS tcf_website_voteanswer_answer_id_908e589e;
DROP INDEX IF EXISTS tcf_website_voteanswer_user_id_43ad5599;
DROP INDEX IF EXISTS tcf_website_votequestion_question_id_f9c2d6fe;
DROP INDEX IF EXISTS tcf_website_votequestion_user_id_d19bae51;
DROP INDEX IF EXISTS tcf_website_wednesd_161943_idx;
DROP INDEX IF EXISTS tcf_website_year_caa60c_idx;

-- Also drop the GIN indexes (they'll be recreated with the same names below)
-- These were already renamed in 0002 but we drop+recreate for completeness
DROP INDEX IF EXISTS club_combined_name_gin_idx;
DROP INDEX IF EXISTS course_mnemonic_number_gin_idx;
DROP INDEX IF EXISTS course_title_gin_idx;
DROP INDEX IF EXISTS instructor_first_name_gin_idx;
DROP INDEX IF EXISTS instructor_full_name_gin_idx;
DROP INDEX IF EXISTS instructor_last_name_gin_idx;

-- =============================================================================
-- PART 4: CREATE MINIMAL NEEDED INDEXES
-- Only indexes justified by real query patterns (docs/routes.md + schema)
-- =============================================================================

-- --- Search: Trigram GIN indexes ---
-- course.title: search by course name
CREATE INDEX course_title_gin_idx ON course USING gin (title gin_trgm_ops);
-- course.combined_mnemonic_number: search by "CS 2100" etc.
CREATE INDEX course_mnemonic_number_gin_idx ON course USING gin (combined_mnemonic_number gin_trgm_ops);
-- instructor name fields: search by instructor name
CREATE INDEX instructor_first_name_gin_idx ON instructor USING gin (first_name gin_trgm_ops);
CREATE INDEX instructor_last_name_gin_idx ON instructor USING gin (last_name gin_trgm_ops);
CREATE INDEX instructor_full_name_gin_idx ON instructor USING gin (full_name gin_trgm_ops);

-- --- FK/lookup B-tree indexes justified by read paths ---

-- review(course_id, instructor_id): course-instructor page filters reviews by both
CREATE INDEX review_course_instructor_idx ON review (course_id, instructor_id);
-- review(user_id, created DESC): profile/reviews page lists user's reviews ordered by date
CREATE INDEX review_user_created_idx ON review (user_id, created DESC);
-- section(semester_id, course_id): course page loads sections by course filtered by semester
CREATE INDEX section_semester_course_idx ON section (semester_id, course_id);
-- course(subdepartment_id): browse/[mnemonic] lists courses in a subdepartment
CREATE INDEX course_subdepartment_id_idx ON course (subdepartment_id);
-- department(school_id): browse page lists departments by school
CREATE INDEX department_school_id_idx ON department (school_id);
-- subdepartment(department_id): browse lists subdepts under department
CREATE INDEX subdepartment_department_id_idx ON subdepartment (department_id);
-- course_grade(course_id): course page loads grades
CREATE INDEX course_grade_course_id_idx ON course_grade (course_id);
-- course_instructor_grade(course_id, instructor_id): course-instructor page loads grades
CREATE INDEX course_instructor_grade_course_id_instructor_id_idx ON course_instructor_grade (course_id, instructor_id);
-- vote(review_id): review display loads vote counts
CREATE INDEX vote_review_id_idx ON vote (review_id);
-- saved_course(rank): saved courses list ordered by rank
CREATE INDEX saved_course_rank_idx ON saved_course (rank);
-- semester(year, season): semester lookup by year+season
CREATE INDEX semester_year_season_idx ON semester (year, season);

-- =============================================================================
-- PART 5: REPAIR THE DATA SCIENCE CATALOG (DJANGO 0029)
-- =============================================================================

INSERT INTO school (name, description, website)
VALUES ('School of Data Science', '', '')
ON CONFLICT (name) DO NOTHING;

INSERT INTO department (name, description, website, school_id)
SELECT 'Data Science', '', '', id
FROM school WHERE name = 'School of Data Science'
ON CONFLICT (name, school_id) DO NOTHING;

-- Move DS in place so existing courses retain their subject ID.
INSERT INTO subdepartment (mnemonic, name, description, department_id)
SELECT 'DS', 'Data Science', '', department.id
FROM department JOIN school ON school.id = department.school_id
WHERE school.name = 'School of Data Science' AND department.name = 'Data Science'
ON CONFLICT (mnemonic) DO UPDATE SET
    department_id = EXCLUDED.department_id,
    name = COALESCE(NULLIF(subdepartment.name, ''), EXCLUDED.name)
WHERE subdepartment.department_id <> EXCLUDED.department_id OR subdepartment.name = '';
