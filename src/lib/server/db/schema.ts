import {
    pgTable,
    serial,
    integer,
    index,
    check,
    varchar,
    smallint,
    timestamp,
    unique,
    uniqueIndex,
    text,
    boolean,
    doublePrecision,
    time,
    uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// =============================================================================
// CORE TABLES (in-scope for app features)
// =============================================================================

export const users = pgTable(
    "users",
    {
        id: serial().primaryKey(),
        password: varchar({ length: 128 }).notNull(),
        lastLogin: timestamp({ withTimezone: true, mode: "string" }),
        isSuperuser: boolean().notNull(),
        username: varchar({ length: 150 }).notNull(),
        firstName: varchar({ length: 150 }).notNull(),
        lastName: varchar({ length: 150 }).notNull(),
        email: varchar({ length: 254 }).notNull(),
        isStaff: boolean().notNull(),
        isActive: boolean().notNull(),
        dateJoined: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        computingId: varchar({ length: 20 }).notNull(),
        graduationYear: integer(),
        cognitoSub: varchar({ length: 255 }).unique(),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
        loginDeletionPending: boolean().notNull().default(false),
    },
    (table) => [
        uniqueIndex("users_username_active_idx")
            .on(table.username)
            .where(sql`deleted_at IS NULL`),
        uniqueIndex("users_computing_id_active_idx")
            .on(table.computingId)
            .where(sql`deleted_at IS NULL`),
    ],
);

export const schools = pgTable("school", {
    id: serial().primaryKey(),
    name: varchar({ length: 255 }).notNull().unique(),
    description: text().notNull(),
    website: varchar({ length: 200 }).notNull(),
});

export const departments = pgTable(
    "department",
    {
        id: serial().primaryKey(),
        name: varchar({ length: 255 }).notNull(),
        description: text().notNull(),
        website: varchar({ length: 200 }).notNull(),
        schoolId: integer()
            .notNull()
            .references(() => schools.id),
    },
    (table) => [
        unique().on(table.name, table.schoolId),
        index("department_school_id_idx").on(table.schoolId),
    ],
);

export const subdepartments = pgTable(
    "subdepartment",
    {
        id: serial().primaryKey(),
        name: varchar({ length: 255 }).notNull(),
        description: text().notNull(),
        mnemonic: varchar({ length: 255 }).notNull().unique(),
        departmentId: integer()
            .notNull()
            .references(() => departments.id),
    },
    (table) => [
        index("subdepartment_department_id_idx").on(table.departmentId),
    ],
);

export const semesters = pgTable(
    "semester",
    {
        id: serial().primaryKey(),
        year: integer().notNull(),
        season: varchar({ length: 7 }).notNull(),
        number: integer().notNull().unique(),
    },
    (table) => [
        index("semester_year_season_idx").on(table.year, table.season),
        unique().on(table.season, table.year),
    ],
);

export const courses = pgTable(
    "course",
    {
        id: serial().primaryKey(),
        title: varchar({ length: 255 }).notNull(),
        description: text().notNull(),
        number: integer().notNull(),
        semesterLastTaughtId: integer()
            .notNull()
            .references(() => semesters.id),
        subdepartmentId: integer()
            .notNull()
            .references(() => subdepartments.id),
        combinedMnemonicNumber: varchar({ length: 255 }).notNull(),
    },
    (table) => [
        index("course_mnemonic_number_gin_idx").using(
            "gin",
            table.combinedMnemonicNumber.op("gin_trgm_ops"),
        ),
        index("course_title_gin_idx").using(
            "gin",
            table.title.op("gin_trgm_ops"),
        ),
        index("course_subdepartment_id_idx").on(table.subdepartmentId),
        unique().on(table.subdepartmentId, table.number),
    ],
);

export const disciplines = pgTable("discipline", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull().unique(),
});

export const courseDisciplines = pgTable(
    "course_discipline",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        disciplineId: integer()
            .notNull()
            .references(() => disciplines.id),
    },
    (table) => [unique().on(table.courseId, table.disciplineId)],
);

export const instructors = pgTable(
    "instructor",
    {
        id: serial().primaryKey(),
        firstName: varchar({ length: 255 }).notNull(),
        lastName: varchar({ length: 255 }).notNull(),
        email: varchar({ length: 254 }).notNull(),
        hidden: boolean().notNull(),
        fullName: varchar({ length: 511 }).notNull(),
    },
    (table) => [
        index("instructor_first_name_gin_idx").using(
            "gin",
            table.firstName.op("gin_trgm_ops"),
        ),
        index("instructor_full_name_gin_idx").using(
            "gin",
            table.fullName.op("gin_trgm_ops"),
        ),
        index("instructor_last_name_gin_idx").using(
            "gin",
            table.lastName.op("gin_trgm_ops"),
        ),
    ],
);

export const instructorDepartments = pgTable(
    "instructor_department",
    {
        id: serial().primaryKey(),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
        departmentId: integer()
            .notNull()
            .references(() => departments.id),
    },
    (table) => [unique().on(table.instructorId, table.departmentId)],
);

export const sections = pgTable(
    "section",
    {
        id: serial().primaryKey(),
        sisSectionNumber: integer().notNull(),
        topic: text().notNull(),
        units: varchar({ length: 10 }).notNull(),
        sectionType: varchar({ length: 255 }).notNull(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        semesterId: integer()
            .notNull()
            .references(() => semesters.id),
        sectionTimes: varchar({ length: 255 }).notNull(),
        cost: varchar({ length: 255 }).notNull(),
        enrollmentLimit: integer(),
        enrollmentTaken: integer(),
        waitlistLimit: integer(),
        waitlistTaken: integer(),
        unitsMin: integer().notNull(),
        unitsMax: integer().notNull(),
    },
    (table) => [
        index("section_semester_course_idx").on(
            table.semesterId,
            table.courseId,
        ),
        unique().on(table.sisSectionNumber, table.semesterId),
    ],
);

export const sectionInstructors = pgTable(
    "section_instructor",
    {
        id: serial().primaryKey(),
        sectionId: integer()
            .notNull()
            .references(() => sections.id),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
    },
    (table) => [unique().on(table.sectionId, table.instructorId)],
);

export const reviews = pgTable(
    "review",
    {
        id: serial().primaryKey(),
        text: text().notNull(),
        instructorRating: smallint().notNull(),
        difficulty: smallint().notNull(),
        recommendability: smallint().notNull(),
        enjoyability: smallint().notNull(),
        hoursPerWeek: smallint().notNull(),
        amountReading: smallint().notNull(),
        amountWriting: smallint().notNull(),
        amountGroup: smallint().notNull(),
        amountHomework: smallint().notNull(),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        modified: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        courseId: integer().references(() => courses.id),
        instructorId: integer().references(() => instructors.id),
        semesterId: integer()
            .notNull()
            .references(() => semesters.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
        hidden: boolean().notNull(),
        email: varchar(),
        clubId: integer().references(() => clubs.id),
    },
    (table) => [
        index("review_course_instructor_idx").on(
            table.courseId,
            table.instructorId,
        ),
        index("review_user_created_idx").on(table.userId, table.created.desc()),
        check("review_amount_group_check", sql`amount_group >= 0`),
        check("review_amount_homework_check", sql`amount_homework >= 0`),
        check("review_amount_reading_check", sql`amount_reading >= 0`),
        check("review_amount_writing_check", sql`amount_writing >= 0`),
        check("review_difficulty_check", sql`difficulty >= 0`),
        check("review_enjoyability_check", sql`enjoyability >= 0`),
        check("review_hours_per_week_check", sql`hours_per_week >= 0`),
        check("review_instructor_rating_check", sql`instructor_rating >= 0`),
        check("review_recommendability_check", sql`recommendability >= 0`),
    ],
);

export const reviewLlmSummaries = pgTable(
    "review_llm_summary",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        summaryText: text().notNull(),
        modelId: varchar({ length: 255 }).notNull(),
        sourceReviewCount: integer().notNull(),
        createdAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
    },
    (table) => [
        unique().on(table.courseId, table.instructorId),
        check(
            "review_llm_summary_source_review_count_check",
            sql`source_review_count >= 0`,
        ),
    ],
);

export const votes = pgTable(
    "vote",
    {
        id: serial().primaryKey(),
        value: integer().notNull(),
        reviewId: integer()
            .notNull()
            .references(() => reviews.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    },
    (table) => [
        index("vote_review_id_idx").on(table.reviewId),
        unique().on(table.userId, table.reviewId),
    ],
);

export const courseGrades = pgTable(
    "course_grade",
    {
        id: serial().primaryKey(),
        average: doublePrecision(),
        aPlus: integer().notNull(),
        a: integer().notNull(),
        aMinus: integer().notNull(),
        bPlus: integer().notNull(),
        b: integer().notNull(),
        bMinus: integer().notNull(),
        cPlus: integer().notNull(),
        c: integer().notNull(),
        cMinus: integer().notNull(),
        totalEnrolled: integer().notNull(),
        courseId: integer().references(() => courses.id),
        dfw: integer().notNull(),
    },
    (table) => [index("course_grade_course_id_idx").on(table.courseId)],
);

export const courseInstructorGrades = pgTable(
    "course_instructor_grade",
    {
        id: serial().primaryKey(),
        average: doublePrecision(),
        aPlus: integer().notNull(),
        a: integer().notNull(),
        aMinus: integer().notNull(),
        bPlus: integer().notNull(),
        b: integer().notNull(),
        bMinus: integer().notNull(),
        cPlus: integer().notNull(),
        c: integer().notNull(),
        cMinus: integer().notNull(),
        totalEnrolled: integer().notNull(),
        courseId: integer().references(() => courses.id),
        instructorId: integer().references(() => instructors.id),
        dfw: integer().notNull(),
    },
    (table) => [
        index("course_instructor_grade_course_id_instructor_id_idx").on(
            table.courseId,
            table.instructorId,
        ),
    ],
);

export const savedCourses = pgTable(
    "saved_course",
    {
        id: serial().primaryKey(),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        rank: integer(),
        notes: text().notNull(),
        courseId: integer()
            .notNull()
            .references(() => courses.id),
        instructorId: integer()
            .notNull()
            .references(() => instructors.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    },
    (table) => [
        index("saved_course_rank_idx").on(table.rank),
        unique().on(table.userId, table.rank),
        unique().on(table.userId, table.courseId, table.instructorId),
        check("saved_course_rank_check", sql`rank >= 0`),
    ],
);

// =============================================================================
// OUT-OF-SCOPE TABLES (kept for data preservation, not used in app code)
// =============================================================================

export const clubCategories = pgTable("club_category", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull().unique(),
    description: text().notNull(),
    slug: varchar({ length: 255 }).notNull().unique(),
});

export const clubs = pgTable("club", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    description: text().notNull(),
    combinedName: varchar({ length: 255 }).notNull(),
    applicationRequired: boolean().notNull(),
    photoUrl: varchar({ length: 255 }).notNull(),
    meetingTime: varchar({ length: 255 }).notNull(),
    categoryId: integer()
        .notNull()
        .references(() => clubCategories.id),
});

export const questions = pgTable("question", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    text: text().notNull(),
    created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    courseId: integer()
        .notNull()
        .references(() => courses.id),
    userId: integer()
        .notNull()
        .references(() => users.id),
    deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    instructorId: integer()
        .notNull()
        .references(() => instructors.id),
});

export const answers = pgTable(
    "answer",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        text: text().notNull(),
        created: timestamp({ withTimezone: true, mode: "string" }).notNull(),
        questionId: integer()
            .notNull()
            .references(() => questions.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
        semesterId: integer()
            .notNull()
            .references(() => semesters.id),
    },
    (table) => [unique().on(table.userId, table.questionId)],
);

export const voteAnswers = pgTable(
    "vote_answer",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        value: integer().notNull(),
        answerId: integer()
            .notNull()
            .references(() => answers.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    },
    (table) => [unique().on(table.userId, table.answerId)],
);

export const voteQuestions = pgTable(
    "vote_question",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        value: integer().notNull(),
        questionId: integer()
            .notNull()
            .references(() => questions.id),
        userId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    },
    (table) => [unique().on(table.userId, table.questionId)],
);

export const blogposts = pgTable("blogpost", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    createdDate: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    modDate: timestamp({ withTimezone: true, mode: "string" }),
    title: varchar({ length: 255 }).notNull(),
    subtitle: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 50 }).notNull().unique(),
    author: varchar({ length: 50 }).notNull(),
    thumbnailImage: varchar({ length: 100 }).notNull(),
    body: text().notNull(),
});

export const schedules = pgTable("schedule", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    userId: integer()
        .notNull()
        .references(() => users.id),
    deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    semesterId: integer()
        .notNull()
        .references(() => semesters.id),
    shareToken: uuid(),
});

export const scheduleBookmarks = pgTable(
    "schedule_bookmark",
    {
        id: integer().primaryKey().generatedByDefaultAsIdentity(),
        scheduleId: integer()
            .notNull()
            .references(() => schedules.id),
        viewerId: integer()
            .notNull()
            .references(() => users.id),
        deletedAt: timestamp({ withTimezone: true, mode: "string" }),
    },
    (table) => [unique().on(table.viewerId, table.scheduleId)],
);

export const scheduledCourses = pgTable("scheduled_course", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    time: varchar({ length: 255 }).notNull(),
    instructorId: integer()
        .notNull()
        .references(() => instructors.id),
    scheduleId: integer()
        .notNull()
        .references(() => schedules.id),
    sectionId: integer()
        .notNull()
        .references(() => sections.id),
    enrolledUnits: integer().notNull(),
});

export const sectionTimes = pgTable("section_time", {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    monday: boolean().notNull(),
    tuesday: boolean().notNull(),
    wednesday: boolean().notNull(),
    thursday: boolean().notNull(),
    friday: boolean().notNull(),
    startTime: time().notNull(),
    endTime: time().notNull(),
    sectionId: integer()
        .notNull()
        .references(() => sections.id),
});
