import { relations } from "drizzle-orm/relations";
import {
    users,
    schools,
    departments,
    subdepartments,
    semesters,
    courses,
    disciplines,
    courseDisciplines,
    instructors,
    instructorDepartments,
    sections,
    sectionInstructors,
    reviews,
    reviewLlmSummaries,
    votes,
    courseGrades,
    courseInstructorGrades,
    savedCourses,
    clubs,
    clubCategories,
    questions,
    answers,
    voteAnswers,
    voteQuestions,
    schedules,
    scheduleBookmarks,
    scheduledCourses,
    sectionTimes,
} from "./schema";

// =============================================================================
// CORE RELATIONS
// =============================================================================

export const userRelations = relations(users, ({ many }) => ({
    reviews: many(reviews),
    votes: many(votes),
    savedCourses: many(savedCourses),
    questions: many(questions),
    answers: many(answers),
    voteAnswers: many(voteAnswers),
    voteQuestions: many(voteQuestions),
    schedules: many(schedules),
    scheduleBookmarks: many(scheduleBookmarks),
}));

export const schoolRelations = relations(schools, ({ many }) => ({
    departments: many(departments),
}));

export const departmentRelations = relations(departments, ({ one, many }) => ({
    school: one(schools, {
        fields: [departments.schoolId],
        references: [schools.id],
    }),
    instructorDepartments: many(instructorDepartments),
    subdepartments: many(subdepartments),
}));

export const subdepartmentRelations = relations(
    subdepartments,
    ({ one, many }) => ({
        department: one(departments, {
            fields: [subdepartments.departmentId],
            references: [departments.id],
        }),
        courses: many(courses),
    }),
);

export const semesterRelations = relations(semesters, ({ many }) => ({
    courses: many(courses),
    reviews: many(reviews),
    sections: many(sections),
    answers: many(answers),
    schedules: many(schedules),
}));

export const courseRelations = relations(courses, ({ one, many }) => ({
    semesterLastTaught: one(semesters, {
        fields: [courses.semesterLastTaughtId],
        references: [semesters.id],
    }),
    subdepartment: one(subdepartments, {
        fields: [courses.subdepartmentId],
        references: [subdepartments.id],
    }),
    courseDisciplines: many(courseDisciplines),
    courseGrades: many(courseGrades),
    courseInstructorGrades: many(courseInstructorGrades),
    reviews: many(reviews),
    reviewLlmSummaries: many(reviewLlmSummaries),
    sections: many(sections),
    questions: many(questions),
    savedCourses: many(savedCourses),
}));

export const disciplineRelations = relations(disciplines, ({ many }) => ({
    courseDisciplines: many(courseDisciplines),
}));

export const courseDisciplineRelations = relations(
    courseDisciplines,
    ({ one }) => ({
        course: one(courses, {
            fields: [courseDisciplines.courseId],
            references: [courses.id],
        }),
        discipline: one(disciplines, {
            fields: [courseDisciplines.disciplineId],
            references: [disciplines.id],
        }),
    }),
);

export const instructorRelations = relations(instructors, ({ many }) => ({
    instructorDepartments: many(instructorDepartments),
    sectionInstructors: many(sectionInstructors),
    courseInstructorGrades: many(courseInstructorGrades),
    reviews: many(reviews),
    reviewLlmSummaries: many(reviewLlmSummaries),
    questions: many(questions),
    savedCourses: many(savedCourses),
    scheduledCourses: many(scheduledCourses),
}));

export const instructorDepartmentRelations = relations(
    instructorDepartments,
    ({ one }) => ({
        instructor: one(instructors, {
            fields: [instructorDepartments.instructorId],
            references: [instructors.id],
        }),
        department: one(departments, {
            fields: [instructorDepartments.departmentId],
            references: [departments.id],
        }),
    }),
);

export const sectionRelations = relations(sections, ({ one, many }) => ({
    course: one(courses, {
        fields: [sections.courseId],
        references: [courses.id],
    }),
    semester: one(semesters, {
        fields: [sections.semesterId],
        references: [semesters.id],
    }),
    sectionInstructors: many(sectionInstructors),
    sectionTimes: many(sectionTimes),
    scheduledCourses: many(scheduledCourses),
}));

export const sectionInstructorRelations = relations(
    sectionInstructors,
    ({ one }) => ({
        section: one(sections, {
            fields: [sectionInstructors.sectionId],
            references: [sections.id],
        }),
        instructor: one(instructors, {
            fields: [sectionInstructors.instructorId],
            references: [instructors.id],
        }),
    }),
);

export const reviewRelations = relations(reviews, ({ one, many }) => ({
    course: one(courses, {
        fields: [reviews.courseId],
        references: [courses.id],
    }),
    instructor: one(instructors, {
        fields: [reviews.instructorId],
        references: [instructors.id],
    }),
    semester: one(semesters, {
        fields: [reviews.semesterId],
        references: [semesters.id],
    }),
    user: one(users, {
        fields: [reviews.userId],
        references: [users.id],
    }),
    club: one(clubs, {
        fields: [reviews.clubId],
        references: [clubs.id],
    }),
    votes: many(votes),
}));

export const reviewLlmSummaryRelations = relations(
    reviewLlmSummaries,
    ({ one }) => ({
        course: one(courses, {
            fields: [reviewLlmSummaries.courseId],
            references: [courses.id],
        }),
        instructor: one(instructors, {
            fields: [reviewLlmSummaries.instructorId],
            references: [instructors.id],
        }),
    }),
);

export const voteRelations = relations(votes, ({ one }) => ({
    review: one(reviews, {
        fields: [votes.reviewId],
        references: [reviews.id],
    }),
    user: one(users, {
        fields: [votes.userId],
        references: [users.id],
    }),
}));

export const courseGradeRelations = relations(courseGrades, ({ one }) => ({
    course: one(courses, {
        fields: [courseGrades.courseId],
        references: [courses.id],
    }),
}));

export const courseInstructorGradeRelations = relations(
    courseInstructorGrades,
    ({ one }) => ({
        course: one(courses, {
            fields: [courseInstructorGrades.courseId],
            references: [courses.id],
        }),
        instructor: one(instructors, {
            fields: [courseInstructorGrades.instructorId],
            references: [instructors.id],
        }),
    }),
);

export const savedCourseRelations = relations(savedCourses, ({ one }) => ({
    course: one(courses, {
        fields: [savedCourses.courseId],
        references: [courses.id],
    }),
    instructor: one(instructors, {
        fields: [savedCourses.instructorId],
        references: [instructors.id],
    }),
    user: one(users, {
        fields: [savedCourses.userId],
        references: [users.id],
    }),
}));

// =============================================================================
// OUT-OF-SCOPE RELATIONS (clubs, schedule, Q&A)
// =============================================================================

export const clubCategoryRelations = relations(clubCategories, ({ many }) => ({
    clubs: many(clubs),
}));

export const clubRelations = relations(clubs, ({ one, many }) => ({
    category: one(clubCategories, {
        fields: [clubs.categoryId],
        references: [clubCategories.id],
    }),
    reviews: many(reviews),
}));

export const questionRelations = relations(questions, ({ one, many }) => ({
    course: one(courses, {
        fields: [questions.courseId],
        references: [courses.id],
    }),
    user: one(users, {
        fields: [questions.userId],
        references: [users.id],
    }),
    instructor: one(instructors, {
        fields: [questions.instructorId],
        references: [instructors.id],
    }),
    answers: many(answers),
    voteQuestions: many(voteQuestions),
}));

export const answerRelations = relations(answers, ({ one, many }) => ({
    question: one(questions, {
        fields: [answers.questionId],
        references: [questions.id],
    }),
    user: one(users, {
        fields: [answers.userId],
        references: [users.id],
    }),
    semester: one(semesters, {
        fields: [answers.semesterId],
        references: [semesters.id],
    }),
    voteAnswers: many(voteAnswers),
}));

export const voteAnswerRelations = relations(voteAnswers, ({ one }) => ({
    answer: one(answers, {
        fields: [voteAnswers.answerId],
        references: [answers.id],
    }),
    user: one(users, {
        fields: [voteAnswers.userId],
        references: [users.id],
    }),
}));

export const voteQuestionRelations = relations(voteQuestions, ({ one }) => ({
    question: one(questions, {
        fields: [voteQuestions.questionId],
        references: [questions.id],
    }),
    user: one(users, {
        fields: [voteQuestions.userId],
        references: [users.id],
    }),
}));

export const scheduleRelations = relations(schedules, ({ one, many }) => ({
    user: one(users, {
        fields: [schedules.userId],
        references: [users.id],
    }),
    semester: one(semesters, {
        fields: [schedules.semesterId],
        references: [semesters.id],
    }),
    scheduleBookmarks: many(scheduleBookmarks),
    scheduledCourses: many(scheduledCourses),
}));

export const scheduleBookmarkRelations = relations(
    scheduleBookmarks,
    ({ one }) => ({
        schedule: one(schedules, {
            fields: [scheduleBookmarks.scheduleId],
            references: [schedules.id],
        }),
        viewer: one(users, {
            fields: [scheduleBookmarks.viewerId],
            references: [users.id],
        }),
    }),
);

export const scheduledCourseRelations = relations(
    scheduledCourses,
    ({ one }) => ({
        instructor: one(instructors, {
            fields: [scheduledCourses.instructorId],
            references: [instructors.id],
        }),
        schedule: one(schedules, {
            fields: [scheduledCourses.scheduleId],
            references: [schedules.id],
        }),
        section: one(sections, {
            fields: [scheduledCourses.sectionId],
            references: [sections.id],
        }),
    }),
);

export const sectionTimeRelations = relations(sectionTimes, ({ one }) => ({
    section: one(sections, {
        fields: [sectionTimes.sectionId],
        references: [sections.id],
    }),
}));
