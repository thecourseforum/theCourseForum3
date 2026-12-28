
SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;

SET default_tablespace = '';

SET default_table_access_method = heap;

-- Name: auth_group; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.auth_group (
    id integer NOT NULL,
    name character varying(150) NOT NULL
);

-- Name: auth_group_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.auth_group_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: auth_group_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.auth_group_id_seq OWNED BY public.auth_group.id;
-- Name: auth_group_permissions; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.auth_group_permissions (
    id integer NOT NULL,
    group_id integer NOT NULL,
    permission_id integer NOT NULL
);

-- Name: auth_group_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.auth_group_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: auth_group_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.auth_group_permissions_id_seq OWNED BY public.auth_group_permissions.id;
-- Name: auth_permission; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.auth_permission (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    content_type_id integer NOT NULL,
    codename character varying(100) NOT NULL
);

-- Name: auth_permission_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.auth_permission_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: auth_permission_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.auth_permission_id_seq OWNED BY public.auth_permission.id;
-- Name: django_admin_log; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.django_admin_log (
    id integer NOT NULL,
    action_time timestamp with time zone NOT NULL,
    object_id text,
    object_repr character varying(200) NOT NULL,
    action_flag smallint NOT NULL,
    change_message text NOT NULL,
    content_type_id integer,
    user_id integer NOT NULL,
    CONSTRAINT django_admin_log_action_flag_check CHECK ((action_flag >= 0))
);

-- Name: django_admin_log_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.django_admin_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: django_admin_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.django_admin_log_id_seq OWNED BY public.django_admin_log.id;
-- Name: django_content_type; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.django_content_type (
    id integer NOT NULL,
    app_label character varying(100) NOT NULL,
    model character varying(100) NOT NULL
);

-- Name: django_content_type_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.django_content_type_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: django_content_type_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.django_content_type_id_seq OWNED BY public.django_content_type.id;
-- Name: django_migrations; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.django_migrations (
    id integer NOT NULL,
    app character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    applied timestamp with time zone NOT NULL
);

-- Name: django_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.django_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: django_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.django_migrations_id_seq OWNED BY public.django_migrations.id;
-- Name: django_session; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.django_session (
    session_key character varying(40) NOT NULL,
    session_data text NOT NULL,
    expire_date timestamp with time zone NOT NULL
);

-- Name: silk_profile; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.silk_profile (
    id integer NOT NULL,
    name character varying(300) NOT NULL,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone,
    time_taken double precision,
    file_path character varying(300) NOT NULL,
    line_num integer,
    end_line_num integer,
    func_name character varying(300) NOT NULL,
    exception_raised boolean NOT NULL,
    dynamic boolean NOT NULL,
    request_id character varying(36)
);

-- Name: silk_profile_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.silk_profile_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: silk_profile_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.silk_profile_id_seq OWNED BY public.silk_profile.id;
-- Name: silk_profile_queries; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.silk_profile_queries (
    id integer NOT NULL,
    profile_id integer NOT NULL,
    sqlquery_id integer NOT NULL
);

-- Name: silk_profile_queries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.silk_profile_queries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: silk_profile_queries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.silk_profile_queries_id_seq OWNED BY public.silk_profile_queries.id;
-- Name: silk_request; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.silk_request (
    id character varying(36) NOT NULL,
    path character varying(190) NOT NULL,
    query_params text NOT NULL,
    raw_body text NOT NULL,
    body text NOT NULL,
    method character varying(10) NOT NULL,
    start_time timestamp with time zone NOT NULL,
    view_name character varying(190),
    end_time timestamp with time zone,
    time_taken double precision,
    encoded_headers text NOT NULL,
    meta_time double precision,
    meta_num_queries integer,
    meta_time_spent_queries double precision,
    pyprofile text NOT NULL,
    num_sql_queries integer NOT NULL,
    prof_file character varying(300) NOT NULL
);

-- Name: silk_response; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.silk_response (
    id character varying(36) NOT NULL,
    status_code integer NOT NULL,
    raw_body text NOT NULL,
    body text NOT NULL,
    encoded_headers text NOT NULL,
    request_id character varying(36) NOT NULL
);

-- Name: silk_sqlquery; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.silk_sqlquery (
    id integer NOT NULL,
    query text NOT NULL,
    start_time timestamp with time zone,
    end_time timestamp with time zone,
    time_taken double precision,
    traceback text NOT NULL,
    request_id character varying(36),
    identifier integer NOT NULL,
    analysis text
);

-- Name: silk_sqlquery_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.silk_sqlquery_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: silk_sqlquery_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.silk_sqlquery_id_seq OWNED BY public.silk_sqlquery.id;
-- Name: social_auth_association; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.social_auth_association (
    id bigint NOT NULL,
    server_url character varying(255) NOT NULL,
    handle character varying(255) NOT NULL,
    secret character varying(255) NOT NULL,
    issued integer NOT NULL,
    lifetime integer NOT NULL,
    assoc_type character varying(64) NOT NULL
);

-- Name: social_auth_association_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.social_auth_association_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: social_auth_association_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.social_auth_association_id_seq OWNED BY public.social_auth_association.id;
-- Name: social_auth_code; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.social_auth_code (
    id bigint NOT NULL,
    email character varying(254) NOT NULL,
    code character varying(32) NOT NULL,
    verified boolean NOT NULL,
    "timestamp" timestamp with time zone NOT NULL
);

-- Name: social_auth_code_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.social_auth_code_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: social_auth_code_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.social_auth_code_id_seq OWNED BY public.social_auth_code.id;
-- Name: social_auth_nonce; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.social_auth_nonce (
    id bigint NOT NULL,
    server_url character varying(255) NOT NULL,
    "timestamp" integer NOT NULL,
    salt character varying(65) NOT NULL
);

-- Name: social_auth_nonce_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.social_auth_nonce_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: social_auth_nonce_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.social_auth_nonce_id_seq OWNED BY public.social_auth_nonce.id;
-- Name: social_auth_partial; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.social_auth_partial (
    id bigint NOT NULL,
    token character varying(32) NOT NULL,
    next_step smallint NOT NULL,
    backend character varying(32) NOT NULL,
    "timestamp" timestamp with time zone NOT NULL,
    data jsonb NOT NULL,
    CONSTRAINT social_auth_partial_next_step_check CHECK ((next_step >= 0))
);

-- Name: social_auth_partial_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.social_auth_partial_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: social_auth_partial_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.social_auth_partial_id_seq OWNED BY public.social_auth_partial.id;
-- Name: social_auth_usersocialauth; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.social_auth_usersocialauth (
    id bigint NOT NULL,
    provider character varying(32) NOT NULL,
    uid character varying(255) NOT NULL,
    user_id integer NOT NULL,
    created timestamp with time zone NOT NULL,
    modified timestamp with time zone NOT NULL,
    extra_data jsonb NOT NULL
);

-- Name: social_auth_usersocialauth_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.social_auth_usersocialauth_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: social_auth_usersocialauth_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.social_auth_usersocialauth_id_seq OWNED BY public.social_auth_usersocialauth.id;
-- Name: tcf_website_answer; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_answer (
    id integer NOT NULL,
    text text NOT NULL,
    created timestamp with time zone NOT NULL,
    question_id integer NOT NULL,
    user_id integer NOT NULL,
    semester_id integer NOT NULL
);

-- Name: tcf_website_answer_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_answer ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_answer_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_blogpost; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_blogpost (
    id integer NOT NULL,
    created_date timestamp with time zone NOT NULL,
    mod_date timestamp with time zone,
    title character varying(255) NOT NULL,
    subtitle character varying(255) NOT NULL,
    slug character varying(50) NOT NULL,
    author character varying(50) NOT NULL,
    thumbnail_image character varying(100) NOT NULL,
    body text NOT NULL
);

-- Name: tcf_website_blogpost_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_blogpost ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_blogpost_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_club; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_club (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text NOT NULL,
    combined_name character varying(255) NOT NULL,
    application_required boolean NOT NULL,
    photo_url character varying(255) NOT NULL,
    meeting_time character varying(255) NOT NULL,
    category_id integer NOT NULL
);

-- Name: tcf_website_club_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_club ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_club_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_clubcategory; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_clubcategory (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text NOT NULL,
    slug character varying(255) NOT NULL
);

-- Name: tcf_website_clubcategory_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_clubcategory ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_clubcategory_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_course; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_course (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text NOT NULL,
    number integer NOT NULL,
    semester_last_taught_id integer NOT NULL,
    subdepartment_id integer NOT NULL,
    combined_mnemonic_number character varying(255) NOT NULL
);

-- Name: tcf_website_course_disciplines; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_course_disciplines (
    id integer NOT NULL,
    course_id integer NOT NULL,
    discipline_id integer NOT NULL
);

-- Name: tcf_website_course_disciplines_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_course_disciplines ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_course_disciplines_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_course_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_course_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_course_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_course_id_seq OWNED BY public.tcf_website_course.id;
-- Name: tcf_website_coursegrade; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_coursegrade (
    id integer NOT NULL,
    average double precision,
    a_plus integer NOT NULL,
    a integer NOT NULL,
    a_minus integer NOT NULL,
    b_plus integer NOT NULL,
    b integer NOT NULL,
    b_minus integer NOT NULL,
    c_plus integer NOT NULL,
    c integer NOT NULL,
    c_minus integer NOT NULL,
    total_enrolled integer NOT NULL,
    course_id integer,
    dfw integer NOT NULL
);

-- Name: tcf_website_coursegrade_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_coursegrade_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_coursegrade_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_coursegrade_id_seq OWNED BY public.tcf_website_coursegrade.id;
-- Name: tcf_website_courseinstructorgrade; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_courseinstructorgrade (
    id integer NOT NULL,
    average double precision,
    a_plus integer NOT NULL,
    a integer NOT NULL,
    a_minus integer NOT NULL,
    b_plus integer NOT NULL,
    b integer NOT NULL,
    b_minus integer NOT NULL,
    c_plus integer NOT NULL,
    c integer NOT NULL,
    c_minus integer NOT NULL,
    total_enrolled integer NOT NULL,
    course_id integer,
    instructor_id integer,
    dfw integer NOT NULL
);

-- Name: tcf_website_courseinstructorgrade_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_courseinstructorgrade_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_courseinstructorgrade_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_courseinstructorgrade_id_seq OWNED BY public.tcf_website_courseinstructorgrade.id;
-- Name: tcf_website_department; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_department (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text NOT NULL,
    website character varying(200) NOT NULL,
    school_id integer NOT NULL
);

-- Name: tcf_website_department_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_department_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_department_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_department_id_seq OWNED BY public.tcf_website_department.id;
-- Name: tcf_website_discipline; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_discipline (
    id integer NOT NULL,
    name character varying(255) NOT NULL
);

-- Name: tcf_website_discipline_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_discipline ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_discipline_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_instructor; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_instructor (
    id integer NOT NULL,
    first_name character varying(255) NOT NULL,
    last_name character varying(255) NOT NULL,
    email character varying(254) NOT NULL,
    hidden boolean NOT NULL,
    full_name character varying(511) NOT NULL
);

-- Name: tcf_website_instructor_departments; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_instructor_departments (
    id integer NOT NULL,
    instructor_id integer NOT NULL,
    department_id integer NOT NULL
);

-- Name: tcf_website_instructor_departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_instructor_departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_instructor_departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_instructor_departments_id_seq OWNED BY public.tcf_website_instructor_departments.id;
-- Name: tcf_website_instructor_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_instructor_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_instructor_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_instructor_id_seq OWNED BY public.tcf_website_instructor.id;
-- Name: tcf_website_question; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_question (
    id integer NOT NULL,
    text text NOT NULL,
    created timestamp with time zone NOT NULL,
    course_id integer NOT NULL,
    user_id integer NOT NULL,
    instructor_id integer NOT NULL
);

-- Name: tcf_website_question_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_question ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_question_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_review; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_review (
    id integer NOT NULL,
    text text NOT NULL,
    instructor_rating smallint NOT NULL,
    difficulty smallint NOT NULL,
    recommendability smallint NOT NULL,
    enjoyability smallint NOT NULL,
    hours_per_week smallint NOT NULL,
    amount_reading smallint NOT NULL,
    amount_writing smallint NOT NULL,
    amount_group smallint NOT NULL,
    amount_homework smallint NOT NULL,
    created timestamp with time zone NOT NULL,
    modified timestamp with time zone NOT NULL,
    course_id integer,
    instructor_id integer,
    semester_id integer NOT NULL,
    user_id integer NOT NULL,
    hidden boolean NOT NULL,
    email character varying,
    toxicity_category character varying NOT NULL,
    toxicity_rating integer NOT NULL,
    club_id integer,
    CONSTRAINT tcf_website_review_amount_group_check CHECK ((amount_group >= 0)),
    CONSTRAINT tcf_website_review_amount_homework_check CHECK ((amount_homework >= 0)),
    CONSTRAINT tcf_website_review_amount_reading_check CHECK ((amount_reading >= 0)),
    CONSTRAINT tcf_website_review_amount_writing_check CHECK ((amount_writing >= 0)),
    CONSTRAINT tcf_website_review_difficulty_check CHECK ((difficulty >= 0)),
    CONSTRAINT tcf_website_review_enjoyability_check CHECK ((enjoyability >= 0)),
    CONSTRAINT tcf_website_review_hours_per_week_check CHECK ((hours_per_week >= 0)),
    CONSTRAINT tcf_website_review_instructor_rating_check CHECK ((instructor_rating >= 0)),
    CONSTRAINT tcf_website_review_recommendability_check CHECK ((recommendability >= 0))
);

-- Name: tcf_website_review_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_review_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_review_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_review_id_seq OWNED BY public.tcf_website_review.id;
-- Name: tcf_website_reviewllmsummary; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_reviewllmsummary (
    id integer NOT NULL,
    summary_text text NOT NULL,
    model_id character varying(255) NOT NULL,
    source_review_count integer NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    course_id integer NOT NULL,
    instructor_id integer NOT NULL,
    CONSTRAINT tcf_website_reviewllmsummary_source_review_count_check CHECK ((source_review_count >= 0))
);

-- Name: tcf_website_reviewllmsummary_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_reviewllmsummary ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_reviewllmsummary_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_savedcourse; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_savedcourse (
    id integer NOT NULL,
    created timestamp with time zone NOT NULL,
    rank integer,
    notes text NOT NULL,
    course_id integer NOT NULL,
    instructor_id integer NOT NULL,
    user_id integer NOT NULL,
    CONSTRAINT tcf_website_savedcourse_rank_check CHECK ((rank >= 0))
);

-- Name: tcf_website_savedcourse_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_savedcourse_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_savedcourse_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_savedcourse_id_seq OWNED BY public.tcf_website_savedcourse.id;
-- Name: tcf_website_schedule; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_schedule (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    user_id integer NOT NULL,
    semester_id integer NOT NULL,
    share_token uuid
);

-- Name: tcf_website_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_schedule ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_schedule_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_schedulebookmark; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_schedulebookmark (
    id integer NOT NULL,
    schedule_id integer NOT NULL,
    viewer_id integer NOT NULL
);

-- Name: tcf_website_schedulebookmark_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_schedulebookmark ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_schedulebookmark_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_scheduledcourse; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_scheduledcourse (
    id integer NOT NULL,
    "time" character varying(255) NOT NULL,
    instructor_id integer NOT NULL,
    schedule_id integer NOT NULL,
    section_id integer NOT NULL,
    enrolled_units integer NOT NULL
);

-- Name: tcf_website_scheduledcourse_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_scheduledcourse ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_scheduledcourse_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_school; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_school (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text NOT NULL,
    website character varying(200) NOT NULL
);

-- Name: tcf_website_school_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_school_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_school_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_school_id_seq OWNED BY public.tcf_website_school.id;
-- Name: tcf_website_section; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_section (
    id integer NOT NULL,
    sis_section_number integer NOT NULL,
    topic text NOT NULL,
    units character varying(10) NOT NULL,
    section_type character varying(255) NOT NULL,
    course_id integer NOT NULL,
    semester_id integer NOT NULL,
    section_times character varying(255) NOT NULL,
    cost character varying(255) NOT NULL,
    enrollment_limit integer,
    enrollment_taken integer,
    waitlist_limit integer,
    waitlist_taken integer,
    units_min integer NOT NULL,
    units_max integer NOT NULL
);

-- Name: tcf_website_section_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_section_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_section_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_section_id_seq OWNED BY public.tcf_website_section.id;
-- Name: tcf_website_section_instructors; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_section_instructors (
    id integer NOT NULL,
    section_id integer NOT NULL,
    instructor_id integer NOT NULL
);

-- Name: tcf_website_section_instructors_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_section_instructors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_section_instructors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_section_instructors_id_seq OWNED BY public.tcf_website_section_instructors.id;
-- Name: tcf_website_sectiontime; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_sectiontime (
    id integer NOT NULL,
    monday boolean NOT NULL,
    tuesday boolean NOT NULL,
    wednesday boolean NOT NULL,
    thursday boolean NOT NULL,
    friday boolean NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    section_id integer NOT NULL
);

-- Name: tcf_website_sectiontime_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_sectiontime ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_sectiontime_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_semester; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_semester (
    id integer NOT NULL,
    year integer NOT NULL,
    season character varying(7) NOT NULL,
    number integer NOT NULL
);

-- Name: tcf_website_semester_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_semester_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_semester_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_semester_id_seq OWNED BY public.tcf_website_semester.id;
-- Name: tcf_website_subdepartment; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_subdepartment (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text NOT NULL,
    mnemonic character varying(255) NOT NULL,
    department_id integer NOT NULL
);

-- Name: tcf_website_subdepartment_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_subdepartment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_subdepartment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_subdepartment_id_seq OWNED BY public.tcf_website_subdepartment.id;
-- Name: tcf_website_user; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_user (
    id integer NOT NULL,
    password character varying(128) NOT NULL,
    last_login timestamp with time zone,
    is_superuser boolean NOT NULL,
    username character varying(150) NOT NULL,
    first_name character varying(150) NOT NULL,
    last_name character varying(150) NOT NULL,
    email character varying(254) NOT NULL,
    is_staff boolean NOT NULL,
    is_active boolean NOT NULL,
    date_joined timestamp with time zone NOT NULL,
    computing_id character varying(20) NOT NULL,
    graduation_year integer
);

-- Name: tcf_website_user_groups; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_user_groups (
    id integer NOT NULL,
    user_id integer NOT NULL,
    group_id integer NOT NULL
);

-- Name: tcf_website_user_groups_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_user_groups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_user_groups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_user_groups_id_seq OWNED BY public.tcf_website_user_groups.id;
-- Name: tcf_website_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_user_id_seq OWNED BY public.tcf_website_user.id;
-- Name: tcf_website_user_user_permissions; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_user_user_permissions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    permission_id integer NOT NULL
);

-- Name: tcf_website_user_user_permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_user_user_permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_user_user_permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_user_user_permissions_id_seq OWNED BY public.tcf_website_user_user_permissions.id;
-- Name: tcf_website_vote; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_vote (
    id integer NOT NULL,
    value integer NOT NULL,
    review_id integer NOT NULL,
    user_id integer NOT NULL
);

-- Name: tcf_website_vote_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

CREATE SEQUENCE public.tcf_website_vote_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

-- Name: tcf_website_vote_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres

ALTER SEQUENCE public.tcf_website_vote_id_seq OWNED BY public.tcf_website_vote.id;
-- Name: tcf_website_voteanswer; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_voteanswer (
    id integer NOT NULL,
    value integer NOT NULL,
    answer_id integer NOT NULL,
    user_id integer NOT NULL
);

-- Name: tcf_website_voteanswer_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_voteanswer ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_voteanswer_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: tcf_website_votequestion; Type: TABLE; Schema: public; Owner: postgres

CREATE TABLE public.tcf_website_votequestion (
    id integer NOT NULL,
    value integer NOT NULL,
    question_id integer NOT NULL,
    user_id integer NOT NULL
);

-- Name: tcf_website_votequestion_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres

ALTER TABLE public.tcf_website_votequestion ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.tcf_website_votequestion_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);
-- Name: auth_group id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group ALTER COLUMN id SET DEFAULT nextval('public.auth_group_id_seq'::regclass);
-- Name: auth_group_permissions id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group_permissions ALTER COLUMN id SET DEFAULT nextval('public.auth_group_permissions_id_seq'::regclass);
-- Name: auth_permission id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_permission ALTER COLUMN id SET DEFAULT nextval('public.auth_permission_id_seq'::regclass);
-- Name: django_admin_log id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_admin_log ALTER COLUMN id SET DEFAULT nextval('public.django_admin_log_id_seq'::regclass);
-- Name: django_content_type id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_content_type ALTER COLUMN id SET DEFAULT nextval('public.django_content_type_id_seq'::regclass);
-- Name: django_migrations id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_migrations ALTER COLUMN id SET DEFAULT nextval('public.django_migrations_id_seq'::regclass);
-- Name: social_auth_association id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_association ALTER COLUMN id SET DEFAULT nextval('public.social_auth_association_id_seq'::regclass);
-- Name: social_auth_code id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_code ALTER COLUMN id SET DEFAULT nextval('public.social_auth_code_id_seq'::regclass);
-- Name: social_auth_nonce id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_nonce ALTER COLUMN id SET DEFAULT nextval('public.social_auth_nonce_id_seq'::regclass);
-- Name: social_auth_partial id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_partial ALTER COLUMN id SET DEFAULT nextval('public.social_auth_partial_id_seq'::regclass);
-- Name: social_auth_usersocialauth id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_usersocialauth ALTER COLUMN id SET DEFAULT nextval('public.social_auth_usersocialauth_id_seq'::regclass);
-- Name: tcf_website_course id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_course_id_seq'::regclass);
-- Name: tcf_website_coursegrade id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_coursegrade ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_coursegrade_id_seq'::regclass);
-- Name: tcf_website_courseinstructorgrade id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_courseinstructorgrade ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_courseinstructorgrade_id_seq'::regclass);
-- Name: tcf_website_department id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_department ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_department_id_seq'::regclass);
-- Name: tcf_website_instructor id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_instructor_id_seq'::regclass);
-- Name: tcf_website_instructor_departments id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor_departments ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_instructor_departments_id_seq'::regclass);
-- Name: tcf_website_review id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_review_id_seq'::regclass);
-- Name: tcf_website_savedcourse id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_savedcourse_id_seq'::regclass);
-- Name: tcf_website_school id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_school ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_school_id_seq'::regclass);
-- Name: tcf_website_section id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_section_id_seq'::regclass);
-- Name: tcf_website_section_instructors id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section_instructors ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_section_instructors_id_seq'::regclass);
-- Name: tcf_website_semester id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_semester ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_semester_id_seq'::regclass);
-- Name: tcf_website_subdepartment id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_subdepartment ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_subdepartment_id_seq'::regclass);
-- Name: tcf_website_user id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_user_id_seq'::regclass);
-- Name: tcf_website_user_groups id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_groups ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_user_groups_id_seq'::regclass);
-- Name: tcf_website_user_user_permissions id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_user_permissions ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_user_user_permissions_id_seq'::regclass);
-- Name: tcf_website_vote id; Type: DEFAULT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_vote ALTER COLUMN id SET DEFAULT nextval('public.tcf_website_vote_id_seq'::regclass);
-- Name: auth_group auth_group_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group
    ADD CONSTRAINT auth_group_name_key UNIQUE (name);
-- Name: auth_group_permissions auth_group_permissions_group_id_permission_id_0cd325b0_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissions_group_id_permission_id_0cd325b0_uniq UNIQUE (group_id, permission_id);
-- Name: auth_group_permissions auth_group_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissions_pkey PRIMARY KEY (id);
-- Name: auth_group auth_group_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group
    ADD CONSTRAINT auth_group_pkey PRIMARY KEY (id);
-- Name: auth_permission auth_permission_content_type_id_codename_01ab375a_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_permission
    ADD CONSTRAINT auth_permission_content_type_id_codename_01ab375a_uniq UNIQUE (content_type_id, codename);
-- Name: auth_permission auth_permission_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_permission
    ADD CONSTRAINT auth_permission_pkey PRIMARY KEY (id);
-- Name: django_admin_log django_admin_log_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_admin_log
    ADD CONSTRAINT django_admin_log_pkey PRIMARY KEY (id);
-- Name: django_content_type django_content_type_app_label_model_76bd3d3b_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_content_type
    ADD CONSTRAINT django_content_type_app_label_model_76bd3d3b_uniq UNIQUE (app_label, model);
-- Name: django_content_type django_content_type_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_content_type
    ADD CONSTRAINT django_content_type_pkey PRIMARY KEY (id);
-- Name: django_migrations django_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_migrations
    ADD CONSTRAINT django_migrations_pkey PRIMARY KEY (id);
-- Name: django_session django_session_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_session
    ADD CONSTRAINT django_session_pkey PRIMARY KEY (session_key);
-- Name: tcf_website_savedcourse one instance for each user-course-instructor pair; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse
    ADD CONSTRAINT "one instance for each user-course-instructor pair" UNIQUE (user_id, course_id, instructor_id);
-- Name: social_auth_association social_auth_association_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_association
    ADD CONSTRAINT social_auth_association_pkey PRIMARY KEY (id);
-- Name: social_auth_association social_auth_association_server_url_handle_078befa2_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_association
    ADD CONSTRAINT social_auth_association_server_url_handle_078befa2_uniq UNIQUE (server_url, handle);
-- Name: social_auth_code social_auth_code_email_code_801b2d02_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_code
    ADD CONSTRAINT social_auth_code_email_code_801b2d02_uniq UNIQUE (email, code);
-- Name: social_auth_code social_auth_code_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_code
    ADD CONSTRAINT social_auth_code_pkey PRIMARY KEY (id);
-- Name: social_auth_nonce social_auth_nonce_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_nonce
    ADD CONSTRAINT social_auth_nonce_pkey PRIMARY KEY (id);
-- Name: social_auth_nonce social_auth_nonce_server_url_timestamp_salt_f6284463_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_nonce
    ADD CONSTRAINT social_auth_nonce_server_url_timestamp_salt_f6284463_uniq UNIQUE (server_url, "timestamp", salt);
-- Name: social_auth_partial social_auth_partial_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_partial
    ADD CONSTRAINT social_auth_partial_pkey PRIMARY KEY (id);
-- Name: social_auth_usersocialauth social_auth_usersocialauth_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_usersocialauth
    ADD CONSTRAINT social_auth_usersocialauth_pkey PRIMARY KEY (id);
-- Name: social_auth_usersocialauth social_auth_usersocialauth_provider_uid_e6b5e668_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_usersocialauth
    ADD CONSTRAINT social_auth_usersocialauth_provider_uid_e6b5e668_uniq UNIQUE (provider, uid);
-- Name: tcf_website_schedulebookmark tcf_schedulebookmark_viewer_schedule_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedulebookmark
    ADD CONSTRAINT tcf_schedulebookmark_viewer_schedule_uniq UNIQUE (viewer_id, schedule_id);
-- Name: tcf_website_answer tcf_website_answer_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_answer
    ADD CONSTRAINT tcf_website_answer_pkey PRIMARY KEY (id);
-- Name: tcf_website_blogpost tcf_website_blogpost_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_blogpost
    ADD CONSTRAINT tcf_website_blogpost_pkey PRIMARY KEY (id);
-- Name: tcf_website_blogpost tcf_website_blogpost_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_blogpost
    ADD CONSTRAINT tcf_website_blogpost_slug_key UNIQUE (slug);
-- Name: tcf_website_club tcf_website_club_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_club
    ADD CONSTRAINT tcf_website_club_pkey PRIMARY KEY (id);
-- Name: tcf_website_clubcategory tcf_website_clubcategory_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_clubcategory
    ADD CONSTRAINT tcf_website_clubcategory_name_key UNIQUE (name);
-- Name: tcf_website_clubcategory tcf_website_clubcategory_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_clubcategory
    ADD CONSTRAINT tcf_website_clubcategory_pkey PRIMARY KEY (id);
-- Name: tcf_website_clubcategory tcf_website_clubcategory_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_clubcategory
    ADD CONSTRAINT tcf_website_clubcategory_slug_key UNIQUE (slug);
-- Name: tcf_website_course_disciplines tcf_website_course_disci_course_id_discipline_id_480cd596_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course_disciplines
    ADD CONSTRAINT tcf_website_course_disci_course_id_discipline_id_480cd596_uniq UNIQUE (course_id, discipline_id);
-- Name: tcf_website_course_disciplines tcf_website_course_disciplines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course_disciplines
    ADD CONSTRAINT tcf_website_course_disciplines_pkey PRIMARY KEY (id);
-- Name: tcf_website_course tcf_website_course_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course
    ADD CONSTRAINT tcf_website_course_pkey PRIMARY KEY (id);
-- Name: tcf_website_coursegrade tcf_website_coursegrade_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_coursegrade
    ADD CONSTRAINT tcf_website_coursegrade_pkey PRIMARY KEY (id);
-- Name: tcf_website_courseinstructorgrade tcf_website_courseinstructorgrade_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_courseinstructorgrade
    ADD CONSTRAINT tcf_website_courseinstructorgrade_pkey PRIMARY KEY (id);
-- Name: tcf_website_department tcf_website_department_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_department
    ADD CONSTRAINT tcf_website_department_pkey PRIMARY KEY (id);
-- Name: tcf_website_discipline tcf_website_discipline_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_discipline
    ADD CONSTRAINT tcf_website_discipline_name_key UNIQUE (name);
-- Name: tcf_website_discipline tcf_website_discipline_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_discipline
    ADD CONSTRAINT tcf_website_discipline_pkey PRIMARY KEY (id);
-- Name: tcf_website_instructor_departments tcf_website_instructor_d_instructor_id_department_7b6b2709_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor_departments
    ADD CONSTRAINT tcf_website_instructor_d_instructor_id_department_7b6b2709_uniq UNIQUE (instructor_id, department_id);
-- Name: tcf_website_instructor_departments tcf_website_instructor_departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor_departments
    ADD CONSTRAINT tcf_website_instructor_departments_pkey PRIMARY KEY (id);
-- Name: tcf_website_instructor tcf_website_instructor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor
    ADD CONSTRAINT tcf_website_instructor_pkey PRIMARY KEY (id);
-- Name: tcf_website_question tcf_website_question_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_question
    ADD CONSTRAINT tcf_website_question_pkey PRIMARY KEY (id);
-- Name: tcf_website_review tcf_website_review_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review
    ADD CONSTRAINT tcf_website_review_pkey PRIMARY KEY (id);
-- Name: tcf_website_reviewllmsummary tcf_website_reviewllmsummary_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_reviewllmsummary
    ADD CONSTRAINT tcf_website_reviewllmsummary_pkey PRIMARY KEY (id);
-- Name: tcf_website_savedcourse tcf_website_savedcourse_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse
    ADD CONSTRAINT tcf_website_savedcourse_pkey PRIMARY KEY (id);
-- Name: tcf_website_schedule tcf_website_schedule_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedule
    ADD CONSTRAINT tcf_website_schedule_pkey PRIMARY KEY (id);
-- Name: tcf_website_schedule tcf_website_schedule_share_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedule
    ADD CONSTRAINT tcf_website_schedule_share_token_key UNIQUE (share_token);
-- Name: tcf_website_schedulebookmark tcf_website_schedulebookmark_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedulebookmark
    ADD CONSTRAINT tcf_website_schedulebookmark_pkey PRIMARY KEY (id);
-- Name: tcf_website_scheduledcourse tcf_website_scheduledcourse_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_scheduledcourse
    ADD CONSTRAINT tcf_website_scheduledcourse_pkey PRIMARY KEY (id);
-- Name: tcf_website_school tcf_website_school_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_school
    ADD CONSTRAINT tcf_website_school_name_key UNIQUE (name);
-- Name: tcf_website_school tcf_website_school_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_school
    ADD CONSTRAINT tcf_website_school_pkey PRIMARY KEY (id);
-- Name: tcf_website_section_instructors tcf_website_section_inst_section_id_instructor_id_1ad8b557_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section_instructors
    ADD CONSTRAINT tcf_website_section_inst_section_id_instructor_id_1ad8b557_uniq UNIQUE (section_id, instructor_id);
-- Name: tcf_website_section_instructors tcf_website_section_instructors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section_instructors
    ADD CONSTRAINT tcf_website_section_instructors_pkey PRIMARY KEY (id);
-- Name: tcf_website_section tcf_website_section_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section
    ADD CONSTRAINT tcf_website_section_pkey PRIMARY KEY (id);
-- Name: tcf_website_sectiontime tcf_website_sectiontime_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_sectiontime
    ADD CONSTRAINT tcf_website_sectiontime_pkey PRIMARY KEY (id);
-- Name: tcf_website_semester tcf_website_semester_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_semester
    ADD CONSTRAINT tcf_website_semester_number_key UNIQUE (number);
-- Name: tcf_website_semester tcf_website_semester_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_semester
    ADD CONSTRAINT tcf_website_semester_pkey PRIMARY KEY (id);
-- Name: tcf_website_subdepartment tcf_website_subdepartment_mnemonic_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_subdepartment
    ADD CONSTRAINT tcf_website_subdepartment_mnemonic_key UNIQUE (mnemonic);
-- Name: tcf_website_subdepartment tcf_website_subdepartment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_subdepartment
    ADD CONSTRAINT tcf_website_subdepartment_pkey PRIMARY KEY (id);
-- Name: tcf_website_user tcf_website_user_computing_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user
    ADD CONSTRAINT tcf_website_user_computing_id_key UNIQUE (computing_id);
-- Name: tcf_website_user_groups tcf_website_user_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_groups
    ADD CONSTRAINT tcf_website_user_groups_pkey PRIMARY KEY (id);
-- Name: tcf_website_user_groups tcf_website_user_groups_user_id_group_id_d9a52802_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_groups
    ADD CONSTRAINT tcf_website_user_groups_user_id_group_id_d9a52802_uniq UNIQUE (user_id, group_id);
-- Name: tcf_website_user tcf_website_user_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user
    ADD CONSTRAINT tcf_website_user_pkey PRIMARY KEY (id);
-- Name: tcf_website_user_user_permissions tcf_website_user_user_pe_user_id_permission_id_debc580a_uniq; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_user_permissions
    ADD CONSTRAINT tcf_website_user_user_pe_user_id_permission_id_debc580a_uniq UNIQUE (user_id, permission_id);
-- Name: tcf_website_user_user_permissions tcf_website_user_user_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_user_permissions
    ADD CONSTRAINT tcf_website_user_user_permissions_pkey PRIMARY KEY (id);
-- Name: tcf_website_user tcf_website_user_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user
    ADD CONSTRAINT tcf_website_user_username_key UNIQUE (username);
-- Name: tcf_website_vote tcf_website_vote_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_vote
    ADD CONSTRAINT tcf_website_vote_pkey PRIMARY KEY (id);
-- Name: tcf_website_voteanswer tcf_website_voteanswer_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_voteanswer
    ADD CONSTRAINT tcf_website_voteanswer_pkey PRIMARY KEY (id);
-- Name: tcf_website_votequestion tcf_website_votequestion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_votequestion
    ADD CONSTRAINT tcf_website_votequestion_pkey PRIMARY KEY (id);
-- Name: tcf_website_answer unique answer per user and question; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_answer
    ADD CONSTRAINT "unique answer per user and question" UNIQUE (user_id, question_id);
-- Name: tcf_website_course unique course subdepartment and number; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course
    ADD CONSTRAINT "unique course subdepartment and number" UNIQUE (subdepartment_id, number);
-- Name: tcf_website_department unique departments per school; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_department
    ADD CONSTRAINT "unique departments per school" UNIQUE (name, school_id);
-- Name: tcf_website_savedcourse unique rank for each user if not NULL; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse
    ADD CONSTRAINT "unique rank for each user if not NULL" UNIQUE (user_id, rank) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_section unique sections per semesters; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section
    ADD CONSTRAINT "unique sections per semesters" UNIQUE (sis_section_number, semester_id);
-- Name: tcf_website_semester unique semesters; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_semester
    ADD CONSTRAINT "unique semesters" UNIQUE (season, year);
-- Name: tcf_website_subdepartment unique subdepartment mnemonics per department; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_subdepartment
    ADD CONSTRAINT "unique subdepartment mnemonics per department" UNIQUE (mnemonic, department_id);
-- Name: tcf_website_voteanswer unique vote per user and answer; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_voteanswer
    ADD CONSTRAINT "unique vote per user and answer" UNIQUE (user_id, answer_id);
-- Name: tcf_website_votequestion unique vote per user and question; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_votequestion
    ADD CONSTRAINT "unique vote per user and question" UNIQUE (user_id, question_id);
-- Name: tcf_website_vote unique vote per user and review; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_vote
    ADD CONSTRAINT "unique vote per user and review" UNIQUE (user_id, review_id);
-- Name: tcf_website_reviewllmsummary unique_course_instructor_summary; Type: CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_reviewllmsummary
    ADD CONSTRAINT unique_course_instructor_summary UNIQUE (course_id, instructor_id);
-- Name: auth_group_name_a6ea08ec_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX auth_group_name_a6ea08ec_like ON public.auth_group USING btree (name varchar_pattern_ops);
-- Name: auth_group_permissions_group_id_b120cbf9; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX auth_group_permissions_group_id_b120cbf9 ON public.auth_group_permissions USING btree (group_id);
-- Name: auth_group_permissions_permission_id_84c5c92e; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX auth_group_permissions_permission_id_84c5c92e ON public.auth_group_permissions USING btree (permission_id);
-- Name: auth_permission_content_type_id_2f476e4b; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX auth_permission_content_type_id_2f476e4b ON public.auth_permission USING btree (content_type_id);
-- Name: club_combined_name; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX club_combined_name ON public.tcf_website_club USING gin (combined_name public.gin_trgm_ops);
-- Name: course_mnemonic_number; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX course_mnemonic_number ON public.tcf_website_course USING gin (combined_mnemonic_number public.gin_trgm_ops);
-- Name: django_admin_log_content_type_id_c4bce8eb; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX django_admin_log_content_type_id_c4bce8eb ON public.django_admin_log USING btree (content_type_id);
-- Name: django_admin_log_user_id_c564eba6; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX django_admin_log_user_id_c564eba6 ON public.django_admin_log USING btree (user_id);
-- Name: django_session_expire_date_a5c62663; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX django_session_expire_date_a5c62663 ON public.django_session USING btree (expire_date);
-- Name: django_session_session_key_c0390e0f_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX django_session_session_key_c0390e0f_like ON public.django_session USING btree (session_key varchar_pattern_ops);
-- Name: first_name_instructor; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX first_name_instructor ON public.tcf_website_instructor USING gin (first_name public.gin_trgm_ops);
-- Name: full_name_instructor; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX full_name_instructor ON public.tcf_website_instructor USING gin (full_name public.gin_trgm_ops);
-- Name: last_name_instructor; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX last_name_instructor ON public.tcf_website_instructor USING gin (last_name public.gin_trgm_ops);
-- Name: social_auth_code_code_a2393167; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_code_code_a2393167 ON public.social_auth_code USING btree (code);
-- Name: social_auth_code_code_a2393167_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_code_code_a2393167_like ON public.social_auth_code USING btree (code varchar_pattern_ops);
-- Name: social_auth_code_timestamp_176b341f; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_code_timestamp_176b341f ON public.social_auth_code USING btree ("timestamp");
-- Name: social_auth_partial_timestamp_50f2119f; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_partial_timestamp_50f2119f ON public.social_auth_partial USING btree ("timestamp");
-- Name: social_auth_partial_token_3017fea3; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_partial_token_3017fea3 ON public.social_auth_partial USING btree (token);
-- Name: social_auth_partial_token_3017fea3_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_partial_token_3017fea3_like ON public.social_auth_partial USING btree (token varchar_pattern_ops);
-- Name: social_auth_usersocialauth_uid_796e51dc; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_usersocialauth_uid_796e51dc ON public.social_auth_usersocialauth USING btree (uid);
-- Name: social_auth_usersocialauth_uid_796e51dc_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_usersocialauth_uid_796e51dc_like ON public.social_auth_usersocialauth USING btree (uid varchar_pattern_ops);
-- Name: social_auth_usersocialauth_user_id_17d28448; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX social_auth_usersocialauth_user_id_17d28448 ON public.social_auth_usersocialauth USING btree (user_id);
-- Name: tcf_website_answer__fc907a_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_answer__fc907a_idx ON public.tcf_website_voteanswer USING btree (answer_id);
-- Name: tcf_website_answer_question_id_c9e7b83c; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_answer_question_id_c9e7b83c ON public.tcf_website_answer USING btree (question_id);
-- Name: tcf_website_answer_semester_id_f6d3d5c8; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_answer_semester_id_f6d3d5c8 ON public.tcf_website_answer USING btree (semester_id);
-- Name: tcf_website_answer_user_id_e26adaa4; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_answer_user_id_e26adaa4 ON public.tcf_website_answer USING btree (user_id);
-- Name: tcf_website_blogpost_slug_1ac5c112_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_blogpost_slug_1ac5c112_like ON public.tcf_website_blogpost USING btree (slug varchar_pattern_ops);
-- Name: tcf_website_club_category_id_84d14c67; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_club_category_id_84d14c67 ON public.tcf_website_club USING btree (category_id);
-- Name: tcf_website_clubcategory_name_53ebdd5c_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_clubcategory_name_53ebdd5c_like ON public.tcf_website_clubcategory USING btree (name varchar_pattern_ops);
-- Name: tcf_website_clubcategory_slug_716a68ca_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_clubcategory_slug_716a68ca_like ON public.tcf_website_clubcategory USING btree (slug varchar_pattern_ops);
-- Name: tcf_website_course__192290_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course__192290_idx ON public.tcf_website_courseinstructorgrade USING btree (course_id);
-- Name: tcf_website_course__4f81de_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course__4f81de_idx ON public.tcf_website_courseinstructorgrade USING btree (course_id, instructor_id);
-- Name: tcf_website_course__76e103_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course__76e103_idx ON public.tcf_website_coursegrade USING btree (course_id);
-- Name: tcf_website_course__84da62_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course__84da62_idx ON public.tcf_website_review USING btree (course_id, instructor_id);
-- Name: tcf_website_course__ea693c_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course__ea693c_idx ON public.tcf_website_section USING btree (course_id);
-- Name: tcf_website_course_disciplines_course_id_4c720389; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course_disciplines_course_id_4c720389 ON public.tcf_website_course_disciplines USING btree (course_id);
-- Name: tcf_website_course_disciplines_discipline_id_d301c93d; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course_disciplines_discipline_id_d301c93d ON public.tcf_website_course_disciplines USING btree (discipline_id);
-- Name: tcf_website_course_semester_last_taught_id_2458636f; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course_semester_last_taught_id_2458636f ON public.tcf_website_course USING btree (semester_last_taught_id);
-- Name: tcf_website_course_subdepartment_id_fb9cd3cb; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_course_subdepartment_id_fb9cd3cb ON public.tcf_website_course USING btree (subdepartment_id);
-- Name: tcf_website_coursegrade_course_id_884d34ff; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_coursegrade_course_id_884d34ff ON public.tcf_website_coursegrade USING btree (course_id);
-- Name: tcf_website_courseinstructorgrade_course_id_ff5b666c; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_courseinstructorgrade_course_id_ff5b666c ON public.tcf_website_courseinstructorgrade USING btree (course_id);
-- Name: tcf_website_courseinstructorgrade_instructor_id_737a39c0; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_courseinstructorgrade_instructor_id_737a39c0 ON public.tcf_website_courseinstructorgrade USING btree (instructor_id);
-- Name: tcf_website_departm_85d335_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_departm_85d335_idx ON public.tcf_website_subdepartment USING btree (department_id);
-- Name: tcf_website_department_school_id_cf44a32b; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_department_school_id_cf44a32b ON public.tcf_website_department USING btree (school_id);
-- Name: tcf_website_discipline_name_dae30cb8_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_discipline_name_dae30cb8_like ON public.tcf_website_discipline USING btree (name varchar_pattern_ops);
-- Name: tcf_website_end_tim_63631f_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_end_tim_63631f_idx ON public.tcf_website_sectiontime USING btree (end_time);
-- Name: tcf_website_friday_f63a33_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_friday_f63a33_idx ON public.tcf_website_sectiontime USING btree (friday);
-- Name: tcf_website_instruc_4bb151_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_instruc_4bb151_idx ON public.tcf_website_courseinstructorgrade USING btree (instructor_id);
-- Name: tcf_website_instruc_bbc502_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_instruc_bbc502_idx ON public.tcf_website_review USING btree (instructor_id, course_id);
-- Name: tcf_website_instruc_dd1304_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_instruc_dd1304_idx ON public.tcf_website_review USING btree (instructor_id);
-- Name: tcf_website_instruc_e12a74_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_instruc_e12a74_idx ON public.tcf_website_courseinstructorgrade USING btree (instructor_id, course_id);
-- Name: tcf_website_instructor_departments_department_id_305734af; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_instructor_departments_department_id_305734af ON public.tcf_website_instructor_departments USING btree (department_id);
-- Name: tcf_website_instructor_departments_instructor_id_5bc1c516; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_instructor_departments_instructor_id_5bc1c516 ON public.tcf_website_instructor_departments USING btree (instructor_id);
-- Name: tcf_website_monday_201753_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_monday_201753_idx ON public.tcf_website_sectiontime USING btree (monday);
-- Name: tcf_website_number_f6373e_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_number_f6373e_idx ON public.tcf_website_semester USING btree (number);
-- Name: tcf_website_questio_ea2a57_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_questio_ea2a57_idx ON public.tcf_website_votequestion USING btree (question_id);
-- Name: tcf_website_question_course_id_953b9f67; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_question_course_id_953b9f67 ON public.tcf_website_question USING btree (course_id);
-- Name: tcf_website_question_instructor_id_f78fdd30; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_question_instructor_id_f78fdd30 ON public.tcf_website_question USING btree (instructor_id);
-- Name: tcf_website_question_user_id_a3b05e7f; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_question_user_id_a3b05e7f ON public.tcf_website_question USING btree (user_id);
-- Name: tcf_website_rank_4f2921_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_rank_4f2921_idx ON public.tcf_website_savedcourse USING btree (rank);
-- Name: tcf_website_review__5435a6_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_review__5435a6_idx ON public.tcf_website_vote USING btree (review_id);
-- Name: tcf_website_review_club_id_3dec0887; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_review_club_id_3dec0887 ON public.tcf_website_review USING btree (club_id);
-- Name: tcf_website_review_course_id_e3ad0f0e; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_review_course_id_e3ad0f0e ON public.tcf_website_review USING btree (course_id);
-- Name: tcf_website_review_instructor_id_1d1977de; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_review_instructor_id_1d1977de ON public.tcf_website_review USING btree (instructor_id);
-- Name: tcf_website_review_semester_id_85781a3b; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_review_semester_id_85781a3b ON public.tcf_website_review USING btree (semester_id);
-- Name: tcf_website_review_user_id_abe1c09c; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_review_user_id_abe1c09c ON public.tcf_website_review USING btree (user_id);
-- Name: tcf_website_reviewllmsummary_course_id_6221c2fc; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_reviewllmsummary_course_id_6221c2fc ON public.tcf_website_reviewllmsummary USING btree (course_id);
-- Name: tcf_website_reviewllmsummary_instructor_id_24a872b2; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_reviewllmsummary_instructor_id_24a872b2 ON public.tcf_website_reviewllmsummary USING btree (instructor_id);
-- Name: tcf_website_savedcourse_course_id_45dce659; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_savedcourse_course_id_45dce659 ON public.tcf_website_savedcourse USING btree (course_id);
-- Name: tcf_website_savedcourse_instructor_id_31f732f6; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_savedcourse_instructor_id_31f732f6 ON public.tcf_website_savedcourse USING btree (instructor_id);
-- Name: tcf_website_savedcourse_user_id_1f7e5b01; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_savedcourse_user_id_1f7e5b01 ON public.tcf_website_savedcourse USING btree (user_id);
-- Name: tcf_website_schedule_semester_id_6b653f4c; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_schedule_semester_id_6b653f4c ON public.tcf_website_schedule USING btree (semester_id);
-- Name: tcf_website_schedule_user_id_fadd3271; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_schedule_user_id_fadd3271 ON public.tcf_website_schedule USING btree (user_id);
-- Name: tcf_website_schedulebookmark_schedule_id_45478a7a; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_schedulebookmark_schedule_id_45478a7a ON public.tcf_website_schedulebookmark USING btree (schedule_id);
-- Name: tcf_website_schedulebookmark_viewer_id_26d06fd4; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_schedulebookmark_viewer_id_26d06fd4 ON public.tcf_website_schedulebookmark USING btree (viewer_id);
-- Name: tcf_website_scheduledcourse_instructor_id_683bed46; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_scheduledcourse_instructor_id_683bed46 ON public.tcf_website_scheduledcourse USING btree (instructor_id);
-- Name: tcf_website_scheduledcourse_schedule_id_0d54a31b; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_scheduledcourse_schedule_id_0d54a31b ON public.tcf_website_scheduledcourse USING btree (schedule_id);
-- Name: tcf_website_scheduledcourse_section_id_14dbd7ef; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_scheduledcourse_section_id_14dbd7ef ON public.tcf_website_scheduledcourse USING btree (section_id);
-- Name: tcf_website_school__d40b59_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_school__d40b59_idx ON public.tcf_website_department USING btree (school_id);
-- Name: tcf_website_school_name_654adfa1_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_school_name_654adfa1_like ON public.tcf_website_school USING btree (name varchar_pattern_ops);
-- Name: tcf_website_section_course_id_6902352e; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_section_course_id_6902352e ON public.tcf_website_section USING btree (course_id);
-- Name: tcf_website_section_instructors_instructor_id_f0ab3526; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_section_instructors_instructor_id_f0ab3526 ON public.tcf_website_section_instructors USING btree (instructor_id);
-- Name: tcf_website_section_instructors_section_id_6d694443; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_section_instructors_section_id_6d694443 ON public.tcf_website_section_instructors USING btree (section_id);
-- Name: tcf_website_section_semester_id_3f632ee7; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_section_semester_id_3f632ee7 ON public.tcf_website_section USING btree (semester_id);
-- Name: tcf_website_sectiontime_section_id_60d3e967; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_sectiontime_section_id_60d3e967 ON public.tcf_website_sectiontime USING btree (section_id);
-- Name: tcf_website_semeste_8d4c29_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_semeste_8d4c29_idx ON public.tcf_website_section USING btree (semester_id, course_id);
-- Name: tcf_website_start_t_12da2b_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_start_t_12da2b_idx ON public.tcf_website_sectiontime USING btree (start_time);
-- Name: tcf_website_subdepartment_department_id_dfad33b8; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_subdepartment_department_id_dfad33b8 ON public.tcf_website_subdepartment USING btree (department_id);
-- Name: tcf_website_subdepartment_mnemonic_741b08c4_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_subdepartment_mnemonic_741b08c4_like ON public.tcf_website_subdepartment USING btree (mnemonic varchar_pattern_ops);
-- Name: tcf_website_thursda_ea277b_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_thursda_ea277b_idx ON public.tcf_website_sectiontime USING btree (thursday);
-- Name: tcf_website_tuesday_a197a4_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_tuesday_a197a4_idx ON public.tcf_website_sectiontime USING btree (tuesday);
-- Name: tcf_website_user_computing_id_5675137c_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_computing_id_5675137c_like ON public.tcf_website_user USING btree (computing_id varchar_pattern_ops);
-- Name: tcf_website_user_groups_group_id_a713af88; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_groups_group_id_a713af88 ON public.tcf_website_user_groups USING btree (group_id);
-- Name: tcf_website_user_groups_user_id_ce768a1b; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_groups_user_id_ce768a1b ON public.tcf_website_user_groups USING btree (user_id);
-- Name: tcf_website_user_id_0f70cf_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_id_0f70cf_idx ON public.tcf_website_review USING btree (user_id, created DESC);
-- Name: tcf_website_user_id_1ac1e7_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_id_1ac1e7_idx ON public.tcf_website_review USING btree (user_id, course_id);
-- Name: tcf_website_user_id_3b30ed_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_id_3b30ed_idx ON public.tcf_website_schedule USING btree (user_id, semester_id);
-- Name: tcf_website_user_user_permissions_permission_id_e46f99be; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_user_permissions_permission_id_e46f99be ON public.tcf_website_user_user_permissions USING btree (permission_id);
-- Name: tcf_website_user_user_permissions_user_id_e6229a6c; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_user_permissions_user_id_e6229a6c ON public.tcf_website_user_user_permissions USING btree (user_id);
-- Name: tcf_website_user_username_99ffafcd_like; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_user_username_99ffafcd_like ON public.tcf_website_user USING btree (username varchar_pattern_ops);
-- Name: tcf_website_viewer__65eaf9_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_viewer__65eaf9_idx ON public.tcf_website_schedulebookmark USING btree (viewer_id, schedule_id);
-- Name: tcf_website_vote_review_id_6f8ddda4; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_vote_review_id_6f8ddda4 ON public.tcf_website_vote USING btree (review_id);
-- Name: tcf_website_vote_user_id_75fb23e1; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_vote_user_id_75fb23e1 ON public.tcf_website_vote USING btree (user_id);
-- Name: tcf_website_voteanswer_answer_id_908e589e; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_voteanswer_answer_id_908e589e ON public.tcf_website_voteanswer USING btree (answer_id);
-- Name: tcf_website_voteanswer_user_id_43ad5599; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_voteanswer_user_id_43ad5599 ON public.tcf_website_voteanswer USING btree (user_id);
-- Name: tcf_website_votequestion_question_id_f9c2d6fe; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_votequestion_question_id_f9c2d6fe ON public.tcf_website_votequestion USING btree (question_id);
-- Name: tcf_website_votequestion_user_id_d19bae51; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_votequestion_user_id_d19bae51 ON public.tcf_website_votequestion USING btree (user_id);
-- Name: tcf_website_wednesd_161943_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_wednesd_161943_idx ON public.tcf_website_sectiontime USING btree (wednesday);
-- Name: tcf_website_year_caa60c_idx; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX tcf_website_year_caa60c_idx ON public.tcf_website_semester USING btree (year, season);
-- Name: title_gin_index; Type: INDEX; Schema: public; Owner: postgres

CREATE INDEX title_gin_index ON public.tcf_website_course USING gin (title public.gin_trgm_ops);
-- Name: auth_group_permissions auth_group_permissio_permission_id_84c5c92e_fk_auth_perm; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissio_permission_id_84c5c92e_fk_auth_perm FOREIGN KEY (permission_id) REFERENCES public.auth_permission(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: auth_group_permissions auth_group_permissions_group_id_b120cbf9_fk_auth_group_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissions_group_id_b120cbf9_fk_auth_group_id FOREIGN KEY (group_id) REFERENCES public.auth_group(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: auth_permission auth_permission_content_type_id_2f476e4b_fk_django_co; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.auth_permission
    ADD CONSTRAINT auth_permission_content_type_id_2f476e4b_fk_django_co FOREIGN KEY (content_type_id) REFERENCES public.django_content_type(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: django_admin_log django_admin_log_content_type_id_c4bce8eb_fk_django_co; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_admin_log
    ADD CONSTRAINT django_admin_log_content_type_id_c4bce8eb_fk_django_co FOREIGN KEY (content_type_id) REFERENCES public.django_content_type(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: django_admin_log django_admin_log_user_id_c564eba6_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.django_admin_log
    ADD CONSTRAINT django_admin_log_user_id_c564eba6_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: social_auth_usersocialauth social_auth_usersoci_user_id_17d28448_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.social_auth_usersocialauth
    ADD CONSTRAINT social_auth_usersoci_user_id_17d28448_fk_tcf_websi FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_answer tcf_website_answer_question_id_c9e7b83c_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_answer
    ADD CONSTRAINT tcf_website_answer_question_id_c9e7b83c_fk_tcf_websi FOREIGN KEY (question_id) REFERENCES public.tcf_website_question(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_answer tcf_website_answer_semester_id_f6d3d5c8_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_answer
    ADD CONSTRAINT tcf_website_answer_semester_id_f6d3d5c8_fk_tcf_websi FOREIGN KEY (semester_id) REFERENCES public.tcf_website_semester(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_answer tcf_website_answer_user_id_e26adaa4_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_answer
    ADD CONSTRAINT tcf_website_answer_user_id_e26adaa4_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_club tcf_website_club_category_id_84d14c67_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_club
    ADD CONSTRAINT tcf_website_club_category_id_84d14c67_fk_tcf_websi FOREIGN KEY (category_id) REFERENCES public.tcf_website_clubcategory(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_course_disciplines tcf_website_course_d_course_id_4c720389_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course_disciplines
    ADD CONSTRAINT tcf_website_course_d_course_id_4c720389_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_course_disciplines tcf_website_course_d_discipline_id_d301c93d_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course_disciplines
    ADD CONSTRAINT tcf_website_course_d_discipline_id_d301c93d_fk_tcf_websi FOREIGN KEY (discipline_id) REFERENCES public.tcf_website_discipline(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_course tcf_website_course_semester_last_taught_2458636f_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course
    ADD CONSTRAINT tcf_website_course_semester_last_taught_2458636f_fk_tcf_websi FOREIGN KEY (semester_last_taught_id) REFERENCES public.tcf_website_semester(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_course tcf_website_course_subdepartment_id_fb9cd3cb_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_course
    ADD CONSTRAINT tcf_website_course_subdepartment_id_fb9cd3cb_fk_tcf_websi FOREIGN KEY (subdepartment_id) REFERENCES public.tcf_website_subdepartment(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_coursegrade tcf_website_coursegr_course_id_884d34ff_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_coursegrade
    ADD CONSTRAINT tcf_website_coursegr_course_id_884d34ff_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_courseinstructorgrade tcf_website_coursein_course_id_ff5b666c_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_courseinstructorgrade
    ADD CONSTRAINT tcf_website_coursein_course_id_ff5b666c_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_courseinstructorgrade tcf_website_coursein_instructor_id_737a39c0_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_courseinstructorgrade
    ADD CONSTRAINT tcf_website_coursein_instructor_id_737a39c0_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_department tcf_website_departme_school_id_cf44a32b_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_department
    ADD CONSTRAINT tcf_website_departme_school_id_cf44a32b_fk_tcf_websi FOREIGN KEY (school_id) REFERENCES public.tcf_website_school(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_instructor_departments tcf_website_instruct_department_id_305734af_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor_departments
    ADD CONSTRAINT tcf_website_instruct_department_id_305734af_fk_tcf_websi FOREIGN KEY (department_id) REFERENCES public.tcf_website_department(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_instructor_departments tcf_website_instruct_instructor_id_5bc1c516_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_instructor_departments
    ADD CONSTRAINT tcf_website_instruct_instructor_id_5bc1c516_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_question tcf_website_question_course_id_953b9f67_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_question
    ADD CONSTRAINT tcf_website_question_course_id_953b9f67_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_question tcf_website_question_instructor_id_f78fdd30_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_question
    ADD CONSTRAINT tcf_website_question_instructor_id_f78fdd30_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_question tcf_website_question_user_id_a3b05e7f_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_question
    ADD CONSTRAINT tcf_website_question_user_id_a3b05e7f_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_review tcf_website_review_club_id_3dec0887_fk_tcf_website_club_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review
    ADD CONSTRAINT tcf_website_review_club_id_3dec0887_fk_tcf_website_club_id FOREIGN KEY (club_id) REFERENCES public.tcf_website_club(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_review tcf_website_review_course_id_e3ad0f0e_fk_tcf_website_course_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review
    ADD CONSTRAINT tcf_website_review_course_id_e3ad0f0e_fk_tcf_website_course_id FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_review tcf_website_review_instructor_id_1d1977de_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review
    ADD CONSTRAINT tcf_website_review_instructor_id_1d1977de_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_review tcf_website_review_semester_id_85781a3b_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review
    ADD CONSTRAINT tcf_website_review_semester_id_85781a3b_fk_tcf_websi FOREIGN KEY (semester_id) REFERENCES public.tcf_website_semester(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_review tcf_website_review_user_id_abe1c09c_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_review
    ADD CONSTRAINT tcf_website_review_user_id_abe1c09c_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_reviewllmsummary tcf_website_reviewll_course_id_6221c2fc_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_reviewllmsummary
    ADD CONSTRAINT tcf_website_reviewll_course_id_6221c2fc_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_reviewllmsummary tcf_website_reviewll_instructor_id_24a872b2_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_reviewllmsummary
    ADD CONSTRAINT tcf_website_reviewll_instructor_id_24a872b2_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_savedcourse tcf_website_savedcou_course_id_45dce659_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse
    ADD CONSTRAINT tcf_website_savedcou_course_id_45dce659_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_savedcourse tcf_website_savedcou_instructor_id_31f732f6_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse
    ADD CONSTRAINT tcf_website_savedcou_instructor_id_31f732f6_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_savedcourse tcf_website_savedcourse_user_id_1f7e5b01_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_savedcourse
    ADD CONSTRAINT tcf_website_savedcourse_user_id_1f7e5b01_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_scheduledcourse tcf_website_schedule_instructor_id_683bed46_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_scheduledcourse
    ADD CONSTRAINT tcf_website_schedule_instructor_id_683bed46_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_scheduledcourse tcf_website_schedule_schedule_id_0d54a31b_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_scheduledcourse
    ADD CONSTRAINT tcf_website_schedule_schedule_id_0d54a31b_fk_tcf_websi FOREIGN KEY (schedule_id) REFERENCES public.tcf_website_schedule(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_schedulebookmark tcf_website_schedule_schedule_id_45478a7a_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedulebookmark
    ADD CONSTRAINT tcf_website_schedule_schedule_id_45478a7a_fk_tcf_websi FOREIGN KEY (schedule_id) REFERENCES public.tcf_website_schedule(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_scheduledcourse tcf_website_schedule_section_id_14dbd7ef_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_scheduledcourse
    ADD CONSTRAINT tcf_website_schedule_section_id_14dbd7ef_fk_tcf_websi FOREIGN KEY (section_id) REFERENCES public.tcf_website_section(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_schedule tcf_website_schedule_semester_id_6b653f4c_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedule
    ADD CONSTRAINT tcf_website_schedule_semester_id_6b653f4c_fk_tcf_websi FOREIGN KEY (semester_id) REFERENCES public.tcf_website_semester(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_schedule tcf_website_schedule_user_id_fadd3271_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedule
    ADD CONSTRAINT tcf_website_schedule_user_id_fadd3271_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_schedulebookmark tcf_website_schedule_viewer_id_26d06fd4_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_schedulebookmark
    ADD CONSTRAINT tcf_website_schedule_viewer_id_26d06fd4_fk_tcf_websi FOREIGN KEY (viewer_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_section_instructors tcf_website_section__instructor_id_f0ab3526_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section_instructors
    ADD CONSTRAINT tcf_website_section__instructor_id_f0ab3526_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_section_instructors tcf_website_section__section_id_6d694443_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section_instructors
    ADD CONSTRAINT tcf_website_section__section_id_6d694443_fk_tcf_websi FOREIGN KEY (section_id) REFERENCES public.tcf_website_section(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_section tcf_website_section_course_id_6902352e_fk_tcf_website_course_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section
    ADD CONSTRAINT tcf_website_section_course_id_6902352e_fk_tcf_website_course_id FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_section tcf_website_section_semester_id_3f632ee7_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_section
    ADD CONSTRAINT tcf_website_section_semester_id_3f632ee7_fk_tcf_websi FOREIGN KEY (semester_id) REFERENCES public.tcf_website_semester(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_sectiontime tcf_website_sectiont_section_id_60d3e967_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_sectiontime
    ADD CONSTRAINT tcf_website_sectiont_section_id_60d3e967_fk_tcf_websi FOREIGN KEY (section_id) REFERENCES public.tcf_website_section(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_subdepartment tcf_website_subdepar_department_id_dfad33b8_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_subdepartment
    ADD CONSTRAINT tcf_website_subdepar_department_id_dfad33b8_fk_tcf_websi FOREIGN KEY (department_id) REFERENCES public.tcf_website_department(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_user_groups tcf_website_user_groups_group_id_a713af88_fk_auth_group_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_groups
    ADD CONSTRAINT tcf_website_user_groups_group_id_a713af88_fk_auth_group_id FOREIGN KEY (group_id) REFERENCES public.auth_group(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_user_groups tcf_website_user_groups_user_id_ce768a1b_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_groups
    ADD CONSTRAINT tcf_website_user_groups_user_id_ce768a1b_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_user_user_permissions tcf_website_user_use_permission_id_e46f99be_fk_auth_perm; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_user_permissions
    ADD CONSTRAINT tcf_website_user_use_permission_id_e46f99be_fk_auth_perm FOREIGN KEY (permission_id) REFERENCES public.auth_permission(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_user_user_permissions tcf_website_user_use_user_id_e6229a6c_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_user_user_permissions
    ADD CONSTRAINT tcf_website_user_use_user_id_e6229a6c_fk_tcf_websi FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_vote tcf_website_vote_review_id_6f8ddda4_fk_tcf_website_review_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_vote
    ADD CONSTRAINT tcf_website_vote_review_id_6f8ddda4_fk_tcf_website_review_id FOREIGN KEY (review_id) REFERENCES public.tcf_website_review(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_vote tcf_website_vote_user_id_75fb23e1_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_vote
    ADD CONSTRAINT tcf_website_vote_user_id_75fb23e1_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_voteanswer tcf_website_voteansw_answer_id_908e589e_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_voteanswer
    ADD CONSTRAINT tcf_website_voteansw_answer_id_908e589e_fk_tcf_websi FOREIGN KEY (answer_id) REFERENCES public.tcf_website_answer(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_voteanswer tcf_website_voteanswer_user_id_43ad5599_fk_tcf_website_user_id; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_voteanswer
    ADD CONSTRAINT tcf_website_voteanswer_user_id_43ad5599_fk_tcf_website_user_id FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_votequestion tcf_website_voteques_question_id_f9c2d6fe_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_votequestion
    ADD CONSTRAINT tcf_website_voteques_question_id_f9c2d6fe_fk_tcf_websi FOREIGN KEY (question_id) REFERENCES public.tcf_website_question(id) DEFERRABLE INITIALLY DEFERRED;
-- Name: tcf_website_votequestion tcf_website_voteques_user_id_d19bae51_fk_tcf_websi; Type: FK CONSTRAINT; Schema: public; Owner: postgres

ALTER TABLE ONLY public.tcf_website_votequestion
    ADD CONSTRAINT tcf_website_voteques_user_id_d19bae51_fk_tcf_websi FOREIGN KEY (user_id) REFERENCES public.tcf_website_user(id) DEFERRABLE INITIALLY DEFERRED;

-- Django 0030: Create the table and its identity sequence before loading dumps.
CREATE TABLE public.tcf_website_courseinstructorsemestergrade (
    id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    average double precision,
    a_plus integer NOT NULL,
    a integer NOT NULL,
    a_minus integer NOT NULL,
    b_plus integer NOT NULL,
    b integer NOT NULL,
    b_minus integer NOT NULL,
    c_plus integer NOT NULL,
    c integer NOT NULL,
    c_minus integer NOT NULL,
    dfw integer NOT NULL,
    total_enrolled integer NOT NULL,
    course_id integer,
    instructor_id integer,
    semester_id integer,
    CONSTRAINT tcf_website_coursein_course_id_9e0e44f8_fk_tcf_websi FOREIGN KEY (course_id) REFERENCES public.tcf_website_course(id) DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT tcf_website_coursein_instructor_id_3a93d248_fk_tcf_websi FOREIGN KEY (instructor_id) REFERENCES public.tcf_website_instructor(id) DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT tcf_website_coursein_semester_id_5aedb291_fk_tcf_websi FOREIGN KEY (semester_id) REFERENCES public.tcf_website_semester(id) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX tcf_website_courseinstructorsemestergrade_course_id_9e0e44f8 ON public.tcf_website_courseinstructorsemestergrade (course_id);
CREATE INDEX tcf_website_courseinstruct_instructor_id_3a93d248 ON public.tcf_website_courseinstructorsemestergrade (instructor_id);
CREATE INDEX tcf_website_courseinstructorsemestergrade_semester_id_5aedb291 ON public.tcf_website_courseinstructorsemestergrade (semester_id);
CREATE INDEX tcf_website_course__5ae076_idx ON public.tcf_website_courseinstructorsemestergrade (course_id, instructor_id, semester_id);

-- Restore the connection's search path for subsequent migrations.
RESET search_path;

