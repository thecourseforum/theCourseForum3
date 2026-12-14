/**
 * Dev Database Seed
 *
 * Populates a freshly-migrated database with a small, deterministic, synthetic
 * dataset so the app is browsable in development without the 21MB production dump.
 *
 * Usage:
 *   DATABASE_URL=postgres://tcf:tcf@localhost:55433/tcf node --experimental-strip-types scripts/seed.ts
 *
 * Or via the package.json script:
 *   DATABASE_URL=... pnpm run db:seed
 */

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { sql } from "drizzle-orm";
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
    sectionTimes,
    reviews,
    reviewLlmSummaries,
    votes,
    courseGrades,
    courseInstructorGrades,
    savedCourses,
} from "../src/lib/server/db/schema.ts";

// ---------------------------------------------------------------------------
// DB connection
// ---------------------------------------------------------------------------

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
    console.error("ERROR: DATABASE_URL environment variable is not set.");
    process.exit(1);
}

const client = postgres(DATABASE_URL);
const db = drizzle(client, { casing: "snake_case" });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function timestamp(dateStr: string): string {
    return new Date(dateStr).toISOString();
}

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

async function seed() {
    console.log("=== Dev Database Seed ===\n");

    // --- Truncate in-scope tables (respects FK ordering via CASCADE) ---
    console.log("[1/14] Truncating in-scope tables...");
    await db.execute(sql`
        TRUNCATE TABLE
            saved_course,
            vote,
            review_llm_summary,
            review,
            course_instructor_grade,
            course_grade,
            course_discipline,
            discipline,
            section_instructor,
            section,
            instructor_department,
            instructor,
            course,
            subdepartment,
            department,
            school,
            semester,
            users
        RESTART IDENTITY CASCADE
    `);
    console.log("       Done.\n");

    // --- Users ---
    console.log("[2/14] Inserting users...");
    const userRows = await db
        .insert(users)
        .values([
            {
                password: "pbkdf2_sha256$fake$hash1",
                isSuperuser: false,
                username: "abc1de",
                firstName: "Alice",
                lastName: "Baker",
                email: "abc1de@virginia.edu",
                isStaff: false,
                isActive: true,
                dateJoined: timestamp("2022-08-20T12:00:00Z"),
                computingId: "abc1de",
                graduationYear: 2025,
            },
            {
                password: "pbkdf2_sha256$fake$hash2",
                isSuperuser: false,
                username: "fgh2ij",
                firstName: "Bob",
                lastName: "Chen",
                email: "fgh2ij@virginia.edu",
                isStaff: false,
                isActive: true,
                dateJoined: timestamp("2022-09-01T12:00:00Z"),
                computingId: "fgh2ij",
                graduationYear: 2025,
            },
            {
                password: "pbkdf2_sha256$fake$hash3",
                isSuperuser: false,
                username: "klm3no",
                firstName: "Carol",
                lastName: "Davis",
                email: "klm3no@virginia.edu",
                isStaff: false,
                isActive: true,
                dateJoined: timestamp("2023-01-15T12:00:00Z"),
                computingId: "klm3no",
                graduationYear: 2026,
            },
            {
                password: "pbkdf2_sha256$fake$hash4",
                isSuperuser: true,
                username: "pqr4st",
                firstName: "Dan",
                lastName: "Evans",
                email: "pqr4st@virginia.edu",
                isStaff: true,
                isActive: true,
                dateJoined: timestamp("2021-06-01T12:00:00Z"),
                computingId: "pqr4st",
                graduationYear: null,
            },
            {
                password: "pbkdf2_sha256$fake$hash5",
                isSuperuser: false,
                username: "uvw5xy",
                firstName: "Eve",
                lastName: "Foster",
                email: "uvw5xy@virginia.edu",
                isStaff: false,
                isActive: true,
                dateJoined: timestamp("2023-08-25T12:00:00Z"),
                computingId: "uvw5xy",
                graduationYear: 2027,
            },
            // Frank and Grace write only the 6th and 7th reviews of the
            // 7-review courses (see the review step).
            {
                password: "pbkdf2_sha256$fake$hash6",
                isSuperuser: false,
                username: "zab6cd",
                firstName: "Frank",
                lastName: "Garcia",
                email: "zab6cd@virginia.edu",
                isStaff: false,
                isActive: true,
                dateJoined: timestamp("2023-09-01T12:00:00Z"),
                computingId: "zab6cd",
                graduationYear: 2027,
            },
            {
                password: "pbkdf2_sha256$fake$hash7",
                isSuperuser: false,
                username: "efg7hi",
                firstName: "Grace",
                lastName: "Hill",
                email: "efg7hi@virginia.edu",
                isStaff: false,
                isActive: true,
                dateJoined: timestamp("2023-09-02T12:00:00Z"),
                computingId: "efg7hi",
                graduationYear: 2027,
            },
        ])
        .returning({ id: users.id });
    const userIds = userRows.map((r) => r.id);
    console.log(`       Inserted ${userIds.length} users.\n`);

    // --- Schools ---
    console.log("[3/14] Inserting schools...");
    const schoolRows = await db
        .insert(schools)
        .values([
            {
                name: "School of Engineering and Applied Science",
                description: "Engineering school at the university.",
                website: "https://engineering.example.edu",
            },
            {
                name: "College of Arts and Sciences",
                description: "Liberal arts and sciences college.",
                website: "https://artsandsciences.example.edu",
            },
            {
                name: "School of Commerce",
                description: "Business and commerce school.",
                website: "https://commerce.example.edu",
            },
        ])
        .returning({ id: schools.id });
    const schoolIds = schoolRows.map((r) => r.id);
    console.log(`       Inserted ${schoolIds.length} schools.\n`);

    // --- Departments ---
    console.log("[4/14] Inserting departments...");
    const deptRows = await db
        .insert(departments)
        .values([
            {
                name: "Computer Science",
                description: "CS department",
                website: "https://cs.example.edu",
                schoolId: schoolIds[0],
            },
            {
                name: "Mathematics",
                description: "Math department",
                website: "https://math.example.edu",
                schoolId: schoolIds[1],
            },
            {
                name: "Applied Mathematics",
                description: "Applied math department",
                website: "https://apma.example.edu",
                schoolId: schoolIds[0],
            },
            {
                name: "English",
                description: "English department",
                website: "https://english.example.edu",
                schoolId: schoolIds[1],
            },
            {
                name: "Physics",
                description: "Physics department",
                website: "https://physics.example.edu",
                schoolId: schoolIds[1],
            },
            {
                name: "Economics",
                description: "Economics department",
                website: "https://econ.example.edu",
                schoolId: schoolIds[2],
            },
        ])
        .returning({ id: departments.id });
    const deptIds = deptRows.map((r) => r.id);
    console.log(`       Inserted ${deptIds.length} departments.\n`);

    // --- Subdepartments ---
    console.log("[5/14] Inserting subdepartments...");
    const subdeptRows = await db
        .insert(subdepartments)
        .values([
            {
                name: "Computer Science",
                description: "CS courses",
                mnemonic: "CS",
                departmentId: deptIds[0],
            },
            {
                name: "Mathematics",
                description: "MATH courses",
                mnemonic: "MATH",
                departmentId: deptIds[1],
            },
            {
                name: "Applied Mathematics",
                description: "APMA courses",
                mnemonic: "APMA",
                departmentId: deptIds[2],
            },
            {
                name: "English",
                description: "ENGL courses",
                mnemonic: "ENGL",
                departmentId: deptIds[3],
            },
            {
                name: "Physics",
                description: "PHYS courses",
                mnemonic: "PHYS",
                departmentId: deptIds[4],
            },
            {
                name: "Economics",
                description: "ECON courses",
                mnemonic: "ECON",
                departmentId: deptIds[5],
            },
            {
                name: "Systems Engineering",
                description: "SYS courses",
                mnemonic: "SYS",
                departmentId: deptIds[0],
            },
            {
                name: "Statistics",
                description: "STAT courses",
                mnemonic: "STAT",
                departmentId: deptIds[1],
            },
        ])
        .returning({ id: subdepartments.id });
    const subdeptIds = subdeptRows.map((r) => r.id);
    console.log(`       Inserted ${subdeptIds.length} subdepartments.\n`);

    // --- Semesters ---
    console.log("[6/14] Inserting semesters...");
    const semesterRows = await db
        .insert(semesters)
        .values([
            { year: 2023, season: "Spring", number: 1231 },
            { year: 2023, season: "Fall", number: 1238 },
            { year: 2024, season: "Spring", number: 1241 },
            { year: 2024, season: "Fall", number: 1248 },
            { year: 2025, season: "Spring", number: 1251 },
            { year: 2025, season: "Fall", number: 1258 },
        ])
        .returning({ id: semesters.id });
    const semesterIds = semesterRows.map((r) => r.id);
    console.log(`       Inserted ${semesterIds.length} semesters.\n`);

    // --- Courses ---
    console.log("[7/14] Inserting courses...");
    const courseData = [
        {
            title: "Data Structures and Algorithms 1",
            number: 2100,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 5,
        },
        {
            title: "Data Structures and Algorithms 2",
            number: 2150,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 5,
        },
        {
            title: "Computer Organization",
            number: 2130,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 4,
        },
        {
            title: "Advanced Software Development",
            number: 3140,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 5,
        },
        {
            title: "Algorithms",
            number: 4102,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 4,
        },
        {
            title: "Machine Learning",
            number: 4774,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 5,
        },
        {
            title: "Operating Systems",
            number: 4414,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 4,
        },
        {
            title: "Theory of Computation",
            number: 3120,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 3,
        },
        {
            title: "Calculus I",
            number: 1310,
            subdeptIdx: 1,
            mnemonic: "MATH",
            semIdx: 5,
        },
        {
            title: "Calculus II",
            number: 1320,
            subdeptIdx: 1,
            mnemonic: "MATH",
            semIdx: 5,
        },
        {
            title: "Linear Algebra",
            number: 3351,
            subdeptIdx: 1,
            mnemonic: "MATH",
            semIdx: 4,
        },
        {
            title: "Differential Equations",
            number: 3250,
            subdeptIdx: 2,
            mnemonic: "APMA",
            semIdx: 5,
        },
        {
            title: "Applied Partial Differential Equations",
            number: 3080,
            subdeptIdx: 2,
            mnemonic: "APMA",
            semIdx: 4,
        },
        {
            title: "Probability",
            number: 3100,
            subdeptIdx: 2,
            mnemonic: "APMA",
            semIdx: 5,
        },
        {
            title: "Academic Writing",
            number: 1010,
            subdeptIdx: 3,
            mnemonic: "ENGL",
            semIdx: 5,
        },
        {
            title: "Shakespeare",
            number: 3500,
            subdeptIdx: 3,
            mnemonic: "ENGL",
            semIdx: 3,
        },
        {
            title: "Introductory Physics I",
            number: 1425,
            subdeptIdx: 4,
            mnemonic: "PHYS",
            semIdx: 5,
        },
        {
            title: "Introductory Physics II",
            number: 1429,
            subdeptIdx: 4,
            mnemonic: "PHYS",
            semIdx: 4,
        },
        {
            title: "Principles of Microeconomics",
            number: 2010,
            subdeptIdx: 5,
            mnemonic: "ECON",
            semIdx: 5,
        },
        {
            title: "Principles of Macroeconomics",
            number: 2020,
            subdeptIdx: 5,
            mnemonic: "ECON",
            semIdx: 4,
        },
        {
            title: "Systems Engineering Design",
            number: 2010,
            subdeptIdx: 6,
            mnemonic: "SYS",
            semIdx: 4,
        },
        {
            title: "Statistical Methods",
            number: 3080,
            subdeptIdx: 7,
            mnemonic: "STAT",
            semIdx: 5,
        },
        {
            title: "Cybersecurity",
            number: 3710,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 4,
        },
        {
            title: "Database Systems",
            number: 4750,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 5,
        },
        {
            title: "Software Testing",
            number: 3250,
            subdeptIdx: 0,
            mnemonic: "CS",
            semIdx: 3,
        },
    ];
    const courseRows = await db
        .insert(courses)
        .values(
            courseData.map((c) => ({
                title: c.title,
                number: c.number,
                subdepartmentId: subdeptIds[c.subdeptIdx],
                semesterLastTaughtId: semesterIds[c.semIdx],
                combinedMnemonicNumber: `${c.mnemonic} ${c.number}`,
                description: `${c.mnemonic} ${c.number}: ${c.title}`,
            })),
        )
        .returning({ id: courses.id });
    const courseIds = courseRows.map((r) => r.id);
    console.log(`       Inserted ${courseIds.length} courses.\n`);

    // --- Disciplines ---
    console.log("[8/14] Inserting disciplines and course_disciplines...");
    const discRows = await db
        .insert(disciplines)
        .values([
            { name: "Computer Science" },
            { name: "Mathematics" },
            { name: "Engineering" },
            { name: "Humanities" },
            { name: "Social Science" },
        ])
        .returning({ id: disciplines.id });
    const discIds = discRows.map((r) => r.id);

    // Map courses to disciplines
    const cdMappings: Array<{ courseId: number; disciplineId: number }> = [];
    // CS courses -> CS + Engineering
    for (let i = 0; i <= 7; i++)
        cdMappings.push({ courseId: courseIds[i], disciplineId: discIds[0] });
    for (let i = 0; i <= 7; i++)
        cdMappings.push({ courseId: courseIds[i], disciplineId: discIds[2] });
    // CS 22-24 also
    for (let i = 22; i <= 24; i++)
        cdMappings.push({ courseId: courseIds[i], disciplineId: discIds[0] });
    // Math courses -> Math
    for (let i = 8; i <= 10; i++)
        cdMappings.push({ courseId: courseIds[i], disciplineId: discIds[1] });
    // APMA -> Math + Engineering
    for (let i = 11; i <= 13; i++)
        cdMappings.push({ courseId: courseIds[i], disciplineId: discIds[1] });
    for (let i = 11; i <= 13; i++)
        cdMappings.push({ courseId: courseIds[i], disciplineId: discIds[2] });
    // English -> Humanities
    cdMappings.push({ courseId: courseIds[14], disciplineId: discIds[3] });
    cdMappings.push({ courseId: courseIds[15], disciplineId: discIds[3] });
    // Physics -> Engineering
    cdMappings.push({ courseId: courseIds[16], disciplineId: discIds[2] });
    cdMappings.push({ courseId: courseIds[17], disciplineId: discIds[2] });
    // Econ -> Social Science
    cdMappings.push({ courseId: courseIds[18], disciplineId: discIds[4] });
    cdMappings.push({ courseId: courseIds[19], disciplineId: discIds[4] });
    // SYS -> Engineering
    cdMappings.push({ courseId: courseIds[20], disciplineId: discIds[2] });
    // STAT -> Math
    cdMappings.push({ courseId: courseIds[21], disciplineId: discIds[1] });

    await db.insert(courseDisciplines).values(cdMappings);
    console.log(
        `       Inserted ${discIds.length} disciplines, ${cdMappings.length} course_disciplines.\n`,
    );

    // --- Instructors ---
    console.log("[9/14] Inserting instructors...");
    const instrData = [
        { firstName: "James", lastName: "Wilson" },
        { firstName: "Maria", lastName: "Garcia" },
        { firstName: "Robert", lastName: "Kim" },
        { firstName: "Sarah", lastName: "Thompson" },
        { firstName: "Michael", lastName: "Patel" },
        { firstName: "Jennifer", lastName: "Nguyen" },
        { firstName: "David", lastName: "Anderson" },
        { firstName: "Lisa", lastName: "Martinez" },
        { firstName: "William", lastName: "Taylor" },
        { firstName: "Emily", lastName: "Brown" },
        { firstName: "Daniel", lastName: "Lee" },
        { firstName: "Rachel", lastName: "Johnson" },
    ];
    const instrRows = await db
        .insert(instructors)
        .values(
            instrData.map((i) => ({
                firstName: i.firstName,
                lastName: i.lastName,
                email: `${i.firstName.toLowerCase()}.${i.lastName.toLowerCase()}@example.edu`,
                hidden: false,
                fullName: `${i.firstName} ${i.lastName}`,
            })),
        )
        .returning({ id: instructors.id });
    const instrIds = instrRows.map((r) => r.id);
    console.log(`       Inserted ${instrIds.length} instructors.\n`);

    // --- Instructor departments ---
    const instrDeptRows = [
        { instructorId: instrIds[0], departmentId: deptIds[0] },
        { instructorId: instrIds[1], departmentId: deptIds[0] },
        { instructorId: instrIds[2], departmentId: deptIds[0] },
        { instructorId: instrIds[3], departmentId: deptIds[1] },
        { instructorId: instrIds[4], departmentId: deptIds[2] },
        { instructorId: instrIds[5], departmentId: deptIds[3] },
        { instructorId: instrIds[6], departmentId: deptIds[4] },
        { instructorId: instrIds[7], departmentId: deptIds[5] },
        { instructorId: instrIds[8], departmentId: deptIds[0] },
        { instructorId: instrIds[9], departmentId: deptIds[1] },
        { instructorId: instrIds[10], departmentId: deptIds[0] },
        { instructorId: instrIds[11], departmentId: deptIds[2] },
    ];
    await db.insert(instructorDepartments).values(instrDeptRows);

    // --- Sections ---
    console.log("[10/14] Inserting sections...");
    // Assign instructors to courses and create sections across semesters
    type SectionDef = {
        courseIdx: number;
        instrIdx: number;
        semIdx: number;
        sisNum: number;
    };
    const sectionDefs: SectionDef[] = [
        // CS 2100 — taught multiple semesters by Wilson
        { courseIdx: 0, instrIdx: 0, semIdx: 3, sisNum: 10001 },
        { courseIdx: 0, instrIdx: 0, semIdx: 4, sisNum: 10002 },
        { courseIdx: 0, instrIdx: 0, semIdx: 5, sisNum: 10003 },
        // CS 2150 — Garcia
        { courseIdx: 1, instrIdx: 1, semIdx: 3, sisNum: 10101 },
        { courseIdx: 1, instrIdx: 1, semIdx: 5, sisNum: 10102 },
        // CS 2130 — Kim
        { courseIdx: 2, instrIdx: 2, semIdx: 4, sisNum: 10201 },
        // CS 3140 — Garcia
        { courseIdx: 3, instrIdx: 1, semIdx: 4, sisNum: 10301 },
        { courseIdx: 3, instrIdx: 1, semIdx: 5, sisNum: 10302 },
        // CS 4102 — Wilson
        { courseIdx: 4, instrIdx: 0, semIdx: 4, sisNum: 10401 },
        // CS 4774 — Patel
        { courseIdx: 5, instrIdx: 4, semIdx: 5, sisNum: 10501 },
        // CS 4414 — Kim
        { courseIdx: 6, instrIdx: 2, semIdx: 4, sisNum: 10601 },
        // CS 3120 — Lee
        { courseIdx: 7, instrIdx: 10, semIdx: 3, sisNum: 10701 },
        // MATH 1310 — Thompson
        { courseIdx: 8, instrIdx: 3, semIdx: 4, sisNum: 20001 },
        { courseIdx: 8, instrIdx: 3, semIdx: 5, sisNum: 20002 },
        // MATH 1320 — Thompson
        { courseIdx: 9, instrIdx: 3, semIdx: 5, sisNum: 20101 },
        // MATH 3351 — Brown
        { courseIdx: 10, instrIdx: 9, semIdx: 4, sisNum: 20201 },
        // APMA 3250 — Patel
        { courseIdx: 11, instrIdx: 4, semIdx: 4, sisNum: 30001 },
        { courseIdx: 11, instrIdx: 4, semIdx: 5, sisNum: 30002 },
        // APMA 3080 — Johnson
        { courseIdx: 12, instrIdx: 11, semIdx: 4, sisNum: 30101 },
        // APMA 3100 — Johnson
        { courseIdx: 13, instrIdx: 11, semIdx: 5, sisNum: 30201 },
        // ENGL 1010 — Nguyen
        { courseIdx: 14, instrIdx: 5, semIdx: 4, sisNum: 40001 },
        { courseIdx: 14, instrIdx: 5, semIdx: 5, sisNum: 40002 },
        // ENGL 3500 — Nguyen
        { courseIdx: 15, instrIdx: 5, semIdx: 3, sisNum: 40101 },
        // PHYS 1425 — Anderson
        { courseIdx: 16, instrIdx: 6, semIdx: 5, sisNum: 50001 },
        // PHYS 1429 — Anderson
        { courseIdx: 17, instrIdx: 6, semIdx: 4, sisNum: 50101 },
        // ECON 2010 — Martinez
        { courseIdx: 18, instrIdx: 7, semIdx: 5, sisNum: 60001 },
        // ECON 2020 — Martinez
        { courseIdx: 19, instrIdx: 7, semIdx: 4, sisNum: 60101 },
        // SYS 2010 — Taylor
        { courseIdx: 20, instrIdx: 8, semIdx: 4, sisNum: 70001 },
        // STAT 3080 — Brown
        { courseIdx: 21, instrIdx: 9, semIdx: 5, sisNum: 80001 },
        // CS 3710 — Lee
        { courseIdx: 22, instrIdx: 10, semIdx: 4, sisNum: 10801 },
        // CS 4750 — Taylor
        { courseIdx: 23, instrIdx: 8, semIdx: 5, sisNum: 10901 },
        // CS 3250 — Kim
        { courseIdx: 24, instrIdx: 2, semIdx: 3, sisNum: 11001 },
        // Additional sections for variety
        { courseIdx: 0, instrIdx: 1, semIdx: 2, sisNum: 10004 },
        { courseIdx: 3, instrIdx: 0, semIdx: 2, sisNum: 10303 },
        { courseIdx: 5, instrIdx: 4, semIdx: 3, sisNum: 10502 },
        { courseIdx: 8, instrIdx: 9, semIdx: 2, sisNum: 20003 },
        { courseIdx: 14, instrIdx: 5, semIdx: 2, sisNum: 40003 },
        { courseIdx: 18, instrIdx: 7, semIdx: 3, sisNum: 60002 },
        { courseIdx: 11, instrIdx: 11, semIdx: 2, sisNum: 30003 },
        { courseIdx: 4, instrIdx: 0, semIdx: 2, sisNum: 10402 },
        { courseIdx: 9, instrIdx: 3, semIdx: 3, sisNum: 20102 },
    ];

    const meeting = {
        display: "MoWeFr 10:00AM - 10:50AM",
        monday: true,
        tuesday: false,
        wednesday: true,
        thursday: false,
        friday: true,
        startTime: "10:00",
        endTime: "10:50",
    };
    const { display, ...meetingTime } = meeting;
    const sectionRows = await db
        .insert(sections)
        .values(
            sectionDefs.map((s) => ({
                sisSectionNumber: s.sisNum,
                topic: "",
                units: "3",
                sectionType: "Lecture",
                courseId: courseIds[s.courseIdx],
                semesterId: semesterIds[s.semIdx],
                sectionTimes: display,
                cost: "",
                enrollmentLimit: 200,
                enrollmentTaken: 150 + (s.sisNum % 50),
                waitlistLimit: 20,
                waitlistTaken: s.sisNum % 10,
                unitsMin: 3,
                unitsMax: 3,
            })),
        )
        .returning({ id: sections.id });
    const sectionIds = sectionRows.map((r) => r.id);
    await db.insert(sectionTimes).values(
        sectionIds.map((sectionId) => ({
            ...meetingTime,
            sectionId,
        })),
    );
    console.log(
        `       Inserted ${sectionIds.length} sections and meeting times.\n`,
    );

    // --- Section instructors ---
    await db.insert(sectionInstructors).values(
        sectionDefs.map((s, idx) => ({
            sectionId: sectionIds[idx],
            instructorId: instrIds[s.instrIdx],
        })),
    );

    // --- Reviews ---
    console.log("[11/14] Inserting reviews...");
    // Generate 120 reviews spread across courses and instructors with varied ratings
    type ReviewDef = {
        courseIdx: number;
        instrIdx: number;
        semIdx: number;
        userIdx: number;
        rating: number;
        difficulty: number;
        enjoyability: number;
        recommendability: number;
        hours: number;
    };

    // Deterministic review generation with variety
    const reviewDefs: ReviewDef[] = [];
    const ratingPatterns = [
        {
            rating: 5,
            difficulty: 3,
            enjoyability: 5,
            recommendability: 5,
            hours: 8,
        },
        {
            rating: 4,
            difficulty: 4,
            enjoyability: 4,
            recommendability: 4,
            hours: 12,
        },
        {
            rating: 3,
            difficulty: 5,
            enjoyability: 2,
            recommendability: 3,
            hours: 15,
        },
        {
            rating: 5,
            difficulty: 2,
            enjoyability: 5,
            recommendability: 5,
            hours: 6,
        },
        {
            rating: 2,
            difficulty: 5,
            enjoyability: 2,
            recommendability: 2,
            hours: 20,
        },
        {
            rating: 4,
            difficulty: 3,
            enjoyability: 4,
            recommendability: 5,
            hours: 10,
        },
        {
            rating: 3,
            difficulty: 4,
            enjoyability: 3,
            recommendability: 3,
            hours: 14,
        },
        {
            rating: 5,
            difficulty: 1,
            enjoyability: 5,
            recommendability: 5,
            hours: 4,
        },
        {
            rating: 1,
            difficulty: 5,
            enjoyability: 1,
            recommendability: 1,
            hours: 25,
        },
        {
            rating: 4,
            difficulty: 2,
            enjoyability: 4,
            recommendability: 4,
            hours: 7,
        },
    ];

    const reviewTexts = [
        "Great course, learned a lot. The professor explains concepts clearly.",
        "Challenging but rewarding. Make sure to start homeworks early.",
        "Heavy workload but the material is interesting and well-organized.",
        "Excellent teaching style, very engaging lectures.",
        "Very difficult course, would not recommend unless you have strong prereqs.",
        "Good introduction to the topic. The assignments are reasonable.",
        "Professor is knowledgeable but lectures can be dry at times.",
        "Amazing course! Changed how I think about the subject.",
        "Overwhelming amount of work. Tests are much harder than the homework.",
        "Solid course. Good balance of theory and practice.",
        "The group projects are well-designed and teach collaboration.",
        "Fast-paced but manageable if you keep up with readings.",
    ];

    // Spread reviews: each of the first 20 courses gets ~5-7 reviews, remaining get ~2-3
    let reviewIdx = 0;
    for (let ci = 0; ci < 20; ci++) {
        const numReviews = ci < 8 ? 7 : 5;
        for (let r = 0; r < numReviews; r++) {
            const pattern =
                ratingPatterns[(reviewIdx * 7 + r * 3) % ratingPatterns.length];
            // The first 5 users cover r = 0-4 once each. A 6th or 7th review
            // would repeat one of them on this course-instructor, which the
            // unique index forbids, so Frank (5) and Grace (6) write those.
            const userIdx = r < 5 ? (reviewIdx + r) % 5 : r;
            const semIdx = Math.min((ci + r) % 5, 5); // pick a semester for the review
            reviewDefs.push({
                courseIdx: ci,
                instrIdx:
                    sectionDefs[ci < sectionDefs.length ? ci : 0].instrIdx,
                semIdx,
                userIdx,
                ...pattern,
            });
            reviewIdx++;
        }
    }
    // A few more for remaining courses
    for (let ci = 20; ci < 25; ci++) {
        for (let r = 0; r < 3; r++) {
            const pattern =
                ratingPatterns[(reviewIdx * 7 + r * 3) % ratingPatterns.length];
            reviewDefs.push({
                courseIdx: ci,
                instrIdx:
                    sectionDefs[ci < sectionDefs.length ? ci : 0].instrIdx,
                semIdx: (ci + r) % 6,
                userIdx: (ci + r) % 5,
                ...pattern,
            });
            reviewIdx++;
        }
    }

    const reviewRows = await db
        .insert(reviews)
        .values(
            reviewDefs.map((r, idx) => ({
                text: reviewTexts[idx % reviewTexts.length],
                instructorRating: r.rating as unknown as number,
                difficulty: r.difficulty as unknown as number,
                recommendability: r.recommendability as unknown as number,
                enjoyability: r.enjoyability as unknown as number,
                hoursPerWeek: r.hours as unknown as number,
                amountReading: ((idx % 5) + 1) as unknown as number,
                amountWriting: ((idx % 4) + 1) as unknown as number,
                amountGroup: ((idx % 3) + 1) as unknown as number,
                amountHomework: ((idx % 5) + 2) as unknown as number,
                created: timestamp(
                    `2024-${String((idx % 11) + 1).padStart(2, "0")}-${String((idx % 28) + 1).padStart(2, "0")}T10:00:00Z`,
                ),
                modified: timestamp(
                    `2024-${String((idx % 11) + 1).padStart(2, "0")}-${String((idx % 28) + 1).padStart(2, "0")}T10:00:00Z`,
                ),
                courseId: courseIds[r.courseIdx],
                instructorId: instrIds[r.instrIdx],
                semesterId: semesterIds[r.semIdx],
                userId: userIds[r.userIdx],
                hidden: false,
            })),
        )
        .returning({ id: reviews.id });
    const reviewIds = reviewRows.map((r) => r.id);
    console.log(`       Inserted ${reviewIds.length} reviews.\n`);

    // --- Review LLM Summaries ---
    console.log("[12/14] Inserting review_llm_summaries, votes, grades...");
    // Create summaries for a few course/instructor pairs
    const summaryPairs = [
        { courseIdx: 0, instrIdx: 0 },
        { courseIdx: 1, instrIdx: 1 },
        { courseIdx: 3, instrIdx: 1 },
        { courseIdx: 5, instrIdx: 4 },
        { courseIdx: 8, instrIdx: 3 },
    ];
    await db.insert(reviewLlmSummaries).values(
        summaryPairs.map((p) => ({
            summaryText: `Students generally find this course well-structured. The instructor is known for clear explanations and fair grading.`,
            modelId: "gpt-4o-2024-05-13",
            sourceReviewCount: 5,
            createdAt: timestamp("2024-12-01T00:00:00Z"),
            updatedAt: timestamp("2024-12-01T00:00:00Z"),
            courseId: courseIds[p.courseIdx],
            instructorId: instrIds[p.instrIdx],
        })),
    );

    // --- Votes ---
    // ~60 votes spread across reviews
    const voteDefs: Array<{ reviewId: number; userId: number; value: number }> =
        [];
    for (let i = 0; i < 60; i++) {
        const rId = reviewIds[i % reviewIds.length];
        const uId = userIds[(i + 2) % 5]; // offset to avoid self-voting often
        // Avoid duplicate (user, review) pairs
        const key = `${uId}-${rId}`;
        if (!voteDefs.some((v) => `${v.userId}-${v.reviewId}` === key)) {
            voteDefs.push({
                reviewId: rId,
                userId: uId,
                value: i % 3 === 0 ? -1 : 1,
            });
        }
    }
    await db.insert(votes).values(voteDefs);

    // --- Course grades ---
    const gradeRows: Array<{
        average: number;
        aPlus: number;
        a: number;
        aMinus: number;
        bPlus: number;
        b: number;
        bMinus: number;
        cPlus: number;
        c: number;
        cMinus: number;
        totalEnrolled: number;
        courseId: number;
        dfw: number;
    }> = [];
    // GPA distribution patterns (realistic)
    const gradePatterns = [
        {
            aPlus: 15,
            a: 40,
            aMinus: 25,
            bPlus: 20,
            b: 15,
            bMinus: 10,
            cPlus: 5,
            c: 5,
            cMinus: 3,
            dfw: 2,
            avg: 3.45,
        },
        {
            aPlus: 5,
            a: 20,
            aMinus: 30,
            bPlus: 25,
            b: 20,
            bMinus: 15,
            cPlus: 10,
            c: 8,
            cMinus: 5,
            dfw: 7,
            avg: 3.05,
        },
        {
            aPlus: 25,
            a: 50,
            aMinus: 20,
            bPlus: 10,
            b: 8,
            bMinus: 5,
            cPlus: 2,
            c: 2,
            cMinus: 1,
            dfw: 1,
            avg: 3.72,
        },
        {
            aPlus: 3,
            a: 15,
            aMinus: 20,
            bPlus: 25,
            b: 30,
            bMinus: 20,
            cPlus: 15,
            c: 12,
            cMinus: 8,
            dfw: 12,
            avg: 2.75,
        },
        {
            aPlus: 10,
            a: 30,
            aMinus: 25,
            bPlus: 20,
            b: 18,
            bMinus: 12,
            cPlus: 8,
            c: 5,
            cMinus: 3,
            dfw: 4,
            avg: 3.28,
        },
    ];
    for (let i = 0; i < 25; i++) {
        const p = gradePatterns[i % gradePatterns.length];
        gradeRows.push({
            average: p.avg,
            aPlus: p.aPlus,
            a: p.a,
            aMinus: p.aMinus,
            bPlus: p.bPlus,
            b: p.b,
            bMinus: p.bMinus,
            cPlus: p.cPlus,
            c: p.c,
            cMinus: p.cMinus,
            totalEnrolled:
                p.aPlus +
                p.a +
                p.aMinus +
                p.bPlus +
                p.b +
                p.bMinus +
                p.cPlus +
                p.c +
                p.cMinus +
                p.dfw,
            courseId: courseIds[i],
            dfw: p.dfw,
        });
    }
    await db.insert(courseGrades).values(gradeRows);

    // --- Course instructor grades ---
    const ciGradeRows: Array<{
        average: number;
        aPlus: number;
        a: number;
        aMinus: number;
        bPlus: number;
        b: number;
        bMinus: number;
        cPlus: number;
        c: number;
        cMinus: number;
        totalEnrolled: number;
        courseId: number;
        instructorId: number;
        dfw: number;
    }> = [];
    // Use unique course/instructor pairs from sections
    const seenCIPairs = new Set<string>();
    for (const sd of sectionDefs) {
        const key = `${sd.courseIdx}-${sd.instrIdx}`;
        if (seenCIPairs.has(key)) continue;
        seenCIPairs.add(key);
        const p =
            gradePatterns[(sd.courseIdx + sd.instrIdx) % gradePatterns.length];
        ciGradeRows.push({
            average: p.avg,
            aPlus: p.aPlus,
            a: p.a,
            aMinus: p.aMinus,
            bPlus: p.bPlus,
            b: p.b,
            bMinus: p.bMinus,
            cPlus: p.cPlus,
            c: p.c,
            cMinus: p.cMinus,
            totalEnrolled:
                p.aPlus +
                p.a +
                p.aMinus +
                p.bPlus +
                p.b +
                p.bMinus +
                p.cPlus +
                p.c +
                p.cMinus +
                p.dfw,
            courseId: courseIds[sd.courseIdx],
            instructorId: instrIds[sd.instrIdx],
            dfw: p.dfw,
        });
    }
    await db.insert(courseInstructorGrades).values(ciGradeRows);

    console.log(
        `       Inserted ${summaryPairs.length} review_llm_summaries, ${voteDefs.length} votes, ${gradeRows.length} course_grades, ${ciGradeRows.length} course_instructor_grades.\n`,
    );

    // --- Saved courses ---
    console.log("[13/14] Inserting saved_courses...");
    const savedRows = [
        {
            userId: userIds[0],
            courseId: courseIds[0],
            instructorId: instrIds[0],
            rank: 1,
        },
        {
            userId: userIds[0],
            courseId: courseIds[3],
            instructorId: instrIds[1],
            rank: 2,
        },
        {
            userId: userIds[1],
            courseId: courseIds[5],
            instructorId: instrIds[4],
            rank: 1,
        },
        {
            userId: userIds[2],
            courseId: courseIds[8],
            instructorId: instrIds[3],
            rank: 1,
        },
        {
            userId: userIds[2],
            courseId: courseIds[11],
            instructorId: instrIds[4],
            rank: 2,
        },
    ];
    await db.insert(savedCourses).values(
        savedRows.map((s) => ({
            created: timestamp("2024-11-01T10:00:00Z"),
            rank: s.rank,
            notes: "",
            courseId: s.courseId,
            instructorId: s.instructorId,
            userId: s.userId,
        })),
    );
    console.log(`       Inserted ${savedRows.length} saved_courses.\n`);

    // --- Summary ---
    console.log("[14/14] Seed complete! Summary:");
    console.log(`  users:                   ${userIds.length}`);
    console.log(`  schools:                 ${schoolIds.length}`);
    console.log(`  departments:             ${deptIds.length}`);
    console.log(`  subdepartments:          ${subdeptIds.length}`);
    console.log(`  semesters:               ${semesterIds.length}`);
    console.log(`  courses:                 ${courseIds.length}`);
    console.log(`  disciplines:             ${discIds.length}`);
    console.log(`  course_disciplines:      ${cdMappings.length}`);
    console.log(`  instructors:             ${instrIds.length}`);
    console.log(`  sections:                ${sectionIds.length}`);
    console.log(`  reviews:                 ${reviewIds.length}`);
    console.log(`  review_llm_summaries:    ${summaryPairs.length}`);
    console.log(`  votes:                   ${voteDefs.length}`);
    console.log(`  course_grades:           ${gradeRows.length}`);
    console.log(`  course_instructor_grades: ${ciGradeRows.length}`);
    console.log(`  saved_courses:           ${savedRows.length}`);
    console.log("");
}

seed()
    .then(() => {
        console.log("=== Done ===");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Seed failed:", err);
        process.exit(1);
    });
