-- Migration: Rename tcf_website_* tables to idiomatic names (strip prefix)
-- Renames tables, sequences, and key constraints/indexes to match the new schema.

-- =============================================================================
-- RENAME TABLES
-- =============================================================================

ALTER TABLE public.tcf_website_answer RENAME TO answer;
ALTER TABLE public.tcf_website_blogpost RENAME TO blogpost;
ALTER TABLE public.tcf_website_club RENAME TO club;
ALTER TABLE public.tcf_website_clubcategory RENAME TO club_category;
ALTER TABLE public.tcf_website_course RENAME TO course;
ALTER TABLE public.tcf_website_course_disciplines RENAME TO course_discipline;
ALTER TABLE public.tcf_website_coursegrade RENAME TO course_grade;
ALTER TABLE public.tcf_website_courseinstructorgrade RENAME TO course_instructor_grade;
ALTER TABLE public.tcf_website_courseinstructorsemestergrade RENAME TO course_instructor_semester_grade;
ALTER TABLE public.tcf_website_department RENAME TO department;
ALTER TABLE public.tcf_website_discipline RENAME TO discipline;
ALTER TABLE public.tcf_website_instructor RENAME TO instructor;
ALTER TABLE public.tcf_website_instructor_departments RENAME TO instructor_department;
ALTER TABLE public.tcf_website_question RENAME TO question;
ALTER TABLE public.tcf_website_review RENAME TO review;
ALTER TABLE public.tcf_website_reviewllmsummary RENAME TO review_llm_summary;
ALTER TABLE public.tcf_website_savedcourse RENAME TO saved_course;
ALTER TABLE public.tcf_website_schedule RENAME TO schedule;
ALTER TABLE public.tcf_website_schedulebookmark RENAME TO schedule_bookmark;
ALTER TABLE public.tcf_website_scheduledcourse RENAME TO scheduled_course;
ALTER TABLE public.tcf_website_school RENAME TO school;
ALTER TABLE public.tcf_website_section RENAME TO section;
ALTER TABLE public.tcf_website_section_instructors RENAME TO section_instructor;
ALTER TABLE public.tcf_website_sectiontime RENAME TO section_time;
ALTER TABLE public.tcf_website_semester RENAME TO semester;
ALTER TABLE public.tcf_website_subdepartment RENAME TO subdepartment;
ALTER TABLE public.tcf_website_user RENAME TO users;
ALTER TABLE public.tcf_website_vote RENAME TO vote;
ALTER TABLE public.tcf_website_voteanswer RENAME TO vote_answer;
ALTER TABLE public.tcf_website_votequestion RENAME TO vote_question;

-- =============================================================================
-- RENAME SEQUENCES to match new table names
-- =============================================================================

ALTER SEQUENCE public.tcf_website_answer_id_seq RENAME TO answer_id_seq;
ALTER SEQUENCE public.tcf_website_blogpost_id_seq RENAME TO blogpost_id_seq;
ALTER SEQUENCE public.tcf_website_club_id_seq RENAME TO club_id_seq;
ALTER SEQUENCE public.tcf_website_clubcategory_id_seq RENAME TO club_category_id_seq;
ALTER SEQUENCE public.tcf_website_course_id_seq RENAME TO course_id_seq;
ALTER SEQUENCE public.tcf_website_course_disciplines_id_seq RENAME TO course_discipline_id_seq;
ALTER SEQUENCE public.tcf_website_coursegrade_id_seq RENAME TO course_grade_id_seq;
ALTER SEQUENCE public.tcf_website_courseinstructorgrade_id_seq RENAME TO course_instructor_grade_id_seq;
ALTER SEQUENCE public.tcf_website_courseinstructorsemestergrade_id_seq RENAME TO course_instructor_semester_grade_id_seq;
ALTER SEQUENCE public.tcf_website_department_id_seq RENAME TO department_id_seq;
ALTER SEQUENCE public.tcf_website_discipline_id_seq RENAME TO discipline_id_seq;
ALTER SEQUENCE public.tcf_website_instructor_id_seq RENAME TO instructor_id_seq;
ALTER SEQUENCE public.tcf_website_instructor_departments_id_seq RENAME TO instructor_department_id_seq;
ALTER SEQUENCE public.tcf_website_question_id_seq RENAME TO question_id_seq;
ALTER SEQUENCE public.tcf_website_review_id_seq RENAME TO review_id_seq;
ALTER SEQUENCE public.tcf_website_reviewllmsummary_id_seq RENAME TO review_llm_summary_id_seq;
ALTER SEQUENCE public.tcf_website_savedcourse_id_seq RENAME TO saved_course_id_seq;
ALTER SEQUENCE public.tcf_website_schedule_id_seq RENAME TO schedule_id_seq;
ALTER SEQUENCE public.tcf_website_schedulebookmark_id_seq RENAME TO schedule_bookmark_id_seq;
ALTER SEQUENCE public.tcf_website_scheduledcourse_id_seq RENAME TO scheduled_course_id_seq;
ALTER SEQUENCE public.tcf_website_school_id_seq RENAME TO school_id_seq;
ALTER SEQUENCE public.tcf_website_section_id_seq RENAME TO section_id_seq;
ALTER SEQUENCE public.tcf_website_section_instructors_id_seq RENAME TO section_instructor_id_seq;
ALTER SEQUENCE public.tcf_website_sectiontime_id_seq RENAME TO section_time_id_seq;
ALTER SEQUENCE public.tcf_website_semester_id_seq RENAME TO semester_id_seq;
ALTER SEQUENCE public.tcf_website_subdepartment_id_seq RENAME TO subdepartment_id_seq;
ALTER SEQUENCE public.tcf_website_user_id_seq RENAME TO users_id_seq;
ALTER SEQUENCE public.tcf_website_vote_id_seq RENAME TO vote_id_seq;
ALTER SEQUENCE public.tcf_website_voteanswer_id_seq RENAME TO vote_answer_id_seq;
ALTER SEQUENCE public.tcf_website_votequestion_id_seq RENAME TO vote_question_id_seq;

-- =============================================================================
-- RENAME GIN TRIGRAM INDEXES to match new table names
-- (These are the search-backbone indexes we MUST preserve)
-- =============================================================================

ALTER INDEX public.course_mnemonic_number RENAME TO course_mnemonic_number_gin_idx;
ALTER INDEX public.title_gin_index RENAME TO course_title_gin_idx;
ALTER INDEX public.first_name_instructor RENAME TO instructor_first_name_gin_idx;
ALTER INDEX public.full_name_instructor RENAME TO instructor_full_name_gin_idx;
ALTER INDEX public.last_name_instructor RENAME TO instructor_last_name_gin_idx;
ALTER INDEX public.club_combined_name RENAME TO club_combined_name_gin_idx;

-- Keep the Django 0030 composite lookup index without rebuilding it after restore.
ALTER INDEX public.tcf_website_course__5ae076_idx RENAME TO course_instructor_semester_grade_lookup_idx;

-- =============================================================================
-- RENAME PRIMARY KEY CONSTRAINTS
-- =============================================================================

ALTER TABLE public.answer RENAME CONSTRAINT tcf_website_answer_pkey TO answer_pkey;
ALTER TABLE public.blogpost RENAME CONSTRAINT tcf_website_blogpost_pkey TO blogpost_pkey;
ALTER TABLE public.club RENAME CONSTRAINT tcf_website_club_pkey TO club_pkey;
ALTER TABLE public.club_category RENAME CONSTRAINT tcf_website_clubcategory_pkey TO club_category_pkey;
ALTER TABLE public.course RENAME CONSTRAINT tcf_website_course_pkey TO course_pkey;
ALTER TABLE public.course_discipline RENAME CONSTRAINT tcf_website_course_disciplines_pkey TO course_discipline_pkey;
ALTER TABLE public.course_grade RENAME CONSTRAINT tcf_website_coursegrade_pkey TO course_grade_pkey;
ALTER TABLE public.course_instructor_grade RENAME CONSTRAINT tcf_website_courseinstructorgrade_pkey TO course_instructor_grade_pkey;
ALTER TABLE public.course_instructor_semester_grade RENAME CONSTRAINT tcf_website_courseinstructorsemestergrade_pkey TO course_instructor_semester_grade_pkey;
ALTER TABLE public.department RENAME CONSTRAINT tcf_website_department_pkey TO department_pkey;
ALTER TABLE public.discipline RENAME CONSTRAINT tcf_website_discipline_pkey TO discipline_pkey;
ALTER TABLE public.instructor RENAME CONSTRAINT tcf_website_instructor_pkey TO instructor_pkey;
ALTER TABLE public.instructor_department RENAME CONSTRAINT tcf_website_instructor_departments_pkey TO instructor_department_pkey;
ALTER TABLE public.question RENAME CONSTRAINT tcf_website_question_pkey TO question_pkey;
ALTER TABLE public.review RENAME CONSTRAINT tcf_website_review_pkey TO review_pkey;
ALTER TABLE public.review_llm_summary RENAME CONSTRAINT tcf_website_reviewllmsummary_pkey TO review_llm_summary_pkey;
ALTER TABLE public.saved_course RENAME CONSTRAINT tcf_website_savedcourse_pkey TO saved_course_pkey;
ALTER TABLE public.schedule RENAME CONSTRAINT tcf_website_schedule_pkey TO schedule_pkey;
ALTER TABLE public.schedule_bookmark RENAME CONSTRAINT tcf_website_schedulebookmark_pkey TO schedule_bookmark_pkey;
ALTER TABLE public.scheduled_course RENAME CONSTRAINT tcf_website_scheduledcourse_pkey TO scheduled_course_pkey;
ALTER TABLE public.school RENAME CONSTRAINT tcf_website_school_pkey TO school_pkey;
ALTER TABLE public.section RENAME CONSTRAINT tcf_website_section_pkey TO section_pkey;
ALTER TABLE public.section_instructor RENAME CONSTRAINT tcf_website_section_instructors_pkey TO section_instructor_pkey;
ALTER TABLE public.section_time RENAME CONSTRAINT tcf_website_sectiontime_pkey TO section_time_pkey;
ALTER TABLE public.semester RENAME CONSTRAINT tcf_website_semester_pkey TO semester_pkey;
ALTER TABLE public.subdepartment RENAME CONSTRAINT tcf_website_subdepartment_pkey TO subdepartment_pkey;
ALTER TABLE public.users RENAME CONSTRAINT tcf_website_user_pkey TO users_pkey;
ALTER TABLE public.vote RENAME CONSTRAINT tcf_website_vote_pkey TO vote_pkey;
ALTER TABLE public.vote_answer RENAME CONSTRAINT tcf_website_voteanswer_pkey TO vote_answer_pkey;
ALTER TABLE public.vote_question RENAME CONSTRAINT tcf_website_votequestion_pkey TO vote_question_pkey;

-- =============================================================================
-- RENAME UNIQUE CONSTRAINTS
-- =============================================================================

ALTER TABLE public.blogpost RENAME CONSTRAINT tcf_website_blogpost_slug_key TO blogpost_slug_key;
ALTER TABLE public.club_category RENAME CONSTRAINT tcf_website_clubcategory_name_key TO club_category_name_key;
ALTER TABLE public.club_category RENAME CONSTRAINT tcf_website_clubcategory_slug_key TO club_category_slug_key;
ALTER TABLE public.course_discipline RENAME CONSTRAINT tcf_website_course_disci_course_id_discipline_id_480cd596_uniq TO course_discipline_course_id_discipline_id_uniq;
ALTER TABLE public.course RENAME CONSTRAINT "unique course subdepartment and number" TO course_subdepartment_id_number_uniq;
ALTER TABLE public.department RENAME CONSTRAINT "unique departments per school" TO department_name_school_id_uniq;
ALTER TABLE public.discipline RENAME CONSTRAINT tcf_website_discipline_name_key TO discipline_name_key;
ALTER TABLE public.instructor_department RENAME CONSTRAINT tcf_website_instructor_d_instructor_id_department_7b6b2709_uniq TO instructor_department_instructor_id_department_id_uniq;
ALTER TABLE public.review_llm_summary RENAME CONSTRAINT unique_course_instructor_summary TO review_llm_summary_course_id_instructor_id_uniq;
ALTER TABLE public.saved_course RENAME CONSTRAINT "one instance for each user-course-instructor pair" TO saved_course_user_id_course_id_instructor_id_uniq;
ALTER TABLE public.saved_course RENAME CONSTRAINT "unique rank for each user if not NULL" TO saved_course_user_id_rank_uniq;
ALTER TABLE public.schedule RENAME CONSTRAINT tcf_website_schedule_share_token_key TO schedule_share_token_key;
ALTER TABLE public.schedule_bookmark RENAME CONSTRAINT tcf_schedulebookmark_viewer_schedule_uniq TO schedule_bookmark_viewer_id_schedule_id_uniq;
ALTER TABLE public.school RENAME CONSTRAINT tcf_website_school_name_key TO school_name_key;
ALTER TABLE public.section_instructor RENAME CONSTRAINT tcf_website_section_inst_section_id_instructor_id_1ad8b557_uniq TO section_instructor_section_id_instructor_id_uniq;
ALTER TABLE public.section RENAME CONSTRAINT "unique sections per semesters" TO section_sis_section_number_semester_id_uniq;
ALTER TABLE public.semester RENAME CONSTRAINT tcf_website_semester_number_key TO semester_number_key;
ALTER TABLE public.semester RENAME CONSTRAINT "unique semesters" TO semester_season_year_uniq;
ALTER TABLE public.subdepartment RENAME CONSTRAINT tcf_website_subdepartment_mnemonic_key TO subdepartment_mnemonic_key;
ALTER TABLE public.subdepartment RENAME CONSTRAINT "unique subdepartment mnemonics per department" TO subdepartment_mnemonic_department_id_uniq;
ALTER TABLE public.users RENAME CONSTRAINT tcf_website_user_computing_id_key TO users_computing_id_key;
ALTER TABLE public.users RENAME CONSTRAINT tcf_website_user_username_key TO users_username_key;
ALTER TABLE public.answer RENAME CONSTRAINT "unique answer per user and question" TO answer_user_id_question_id_uniq;
ALTER TABLE public.vote RENAME CONSTRAINT "unique vote per user and review" TO vote_user_id_review_id_uniq;
ALTER TABLE public.vote_answer RENAME CONSTRAINT "unique vote per user and answer" TO vote_answer_user_id_answer_id_uniq;
ALTER TABLE public.vote_question RENAME CONSTRAINT "unique vote per user and question" TO vote_question_user_id_question_id_uniq;
