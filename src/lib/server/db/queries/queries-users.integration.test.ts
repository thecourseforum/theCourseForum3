/**
 * Integration tests for user queries (findUserByComputingId, createUser,
 * updateUser, deleteUser). Seed: Alice has computing ID abc1de.
 */
import { describe, it, expect, afterAll, afterEach, beforeEach } from "vitest";
import {
    findUserByCognitoSub,
    findUserByComputingId,
    createUser,
    saveSignup,
    updateUser,
    deleteUser,
    markLoginDeleted,
} from "./users";
import {
    checkDuplicateReview,
    clearVote,
    createReview,
    upsertVote,
} from "./mutations";
import { advancedSearch } from "./browse";
import {
    getCourseByMnemonicNumber,
    getCourseInstructors,
    listCoursesBySubdepartment,
} from "./courses";
import { listCoursesByDepartment } from "./departments";
import { getInstructorById } from "./instructors";
import { getMePersonalization } from "./me";
import {
    getCourseInstructorReviewStats,
    getPaginatedReviewsForCourseInstructor,
    getReviewsByUser,
    getReviewsForCourseInstructor,
} from "./reviews";
import { searchCourses, searchInstructors } from "./search";
import { load as loadHome } from "../../../../routes/+page.server";
import { client, db } from "../test-client";
import { sql } from "drizzle-orm";

const TEST_COMPUTING_ID = "zzz9qq";

async function cleanup() {
    await db.execute(
        sql`DELETE FROM users WHERE computing_id = ${TEST_COMPUTING_ID}`,
    );
}

afterAll(async () => {
    await cleanup();
    await client.end();
});

describe("findUserByComputingId", () => {
    it("finds a seeded user", async () => {
        const user = await findUserByComputingId("abc1de");
        expect(user?.email).toBe("abc1de@virginia.edu");
    });

    it("returns null for an unknown computing ID", async () => {
        expect(await findUserByComputingId("nobody0")).toBeNull();
    });
});

describe("createUser + updateUser", () => {
    it("creates a user, then updates its synced attributes", async () => {
        await cleanup();

        const created = await createUser({
            email: `${TEST_COMPUTING_ID}@virginia.edu`,
            computingId: TEST_COMPUTING_ID,
            firstName: "Test",
            lastName: "User",
        });
        expect(created?.computingId).toBe(TEST_COMPUTING_ID);

        await updateUser(created!.id, { firstName: "Renamed" });

        const found = await findUserByComputingId(TEST_COMPUTING_ID);
        expect(found?.id).toBe(created!.id);
        expect(found?.firstName).toBe("Renamed");
    });
});

describe("saveSignup", () => {
    beforeEach(cleanup);

    const signup = (firstName: string, lastName: string) =>
        saveSignup({
            email: `${TEST_COMPUTING_ID}@virginia.edu`,
            computingId: TEST_COMPUTING_ID,
            firstName,
            lastName,
        });

    it("replaces the name until the user has signed in", async () => {
        await signup("Someone", "Else");
        await signup("Jane", "Doe");

        const pending = await findUserByComputingId(TEST_COMPUTING_ID);
        expect(pending).toMatchObject({
            firstName: "Jane",
            lastName: "Doe",
            lastLogin: null,
        });

        await updateUser(pending!.id, { lastLogin: new Date().toISOString() });
        await signup("Someone", "Else");
        expect(await findUserByComputingId(TEST_COMPUTING_ID)).toMatchObject({
            id: pending!.id,
            firstName: "Jane",
            lastName: "Doe",
        });
    });

    it("fills in the name of an existing user without one", async () => {
        const user = await createUser({
            email: `${TEST_COMPUTING_ID}@virginia.edu`,
            computingId: TEST_COMPUTING_ID,
            firstName: "",
            lastName: "",
        });
        expect(user?.lastLogin).not.toBeNull();

        await signup("Jane", "Doe");
        expect(await findUserByComputingId(TEST_COMPUTING_ID)).toMatchObject({
            id: user!.id,
            firstName: "Jane",
            lastName: "Doe",
        });
    });
});

describe("deleteUser", () => {
    const names = ["zzz7aa", "zzz7bb"];

    const tables = [
        ["vote_answer", "user_id"],
        ["vote_question", "user_id"],
        ["vote", "user_id"],
        ["answer", "user_id"],
        ["question", "user_id"],
        ["schedule_bookmark", "viewer_id"],
        ["schedule", "user_id"],
        ["saved_course", "user_id"],
        ["review", "user_id"],
    ];

    afterEach(async () => {
        const ours = sql`(SELECT id FROM users WHERE computing_id IN (${names[0]}, ${names[1]}))`;
        await db.execute(
            sql`DELETE FROM scheduled_course WHERE schedule_id IN (SELECT id FROM schedule WHERE user_id IN ${ours})`,
        );
        for (const [table, column] of tables) {
            await db.execute(
                sql`DELETE FROM ${sql.identifier(table)} WHERE ${sql.identifier(column)} IN ${ours}`,
            );
        }
        await db.execute(sql`DELETE FROM users WHERE id IN ${ours}`);
    });

    async function count(query: ReturnType<typeof sql>) {
        const [row] = await db.execute<{ n: number }>(
            sql`SELECT COUNT(*)::int AS n FROM ${query}`,
        );
        return row.n;
    }

    async function insertId(query: ReturnType<typeof sql>) {
        const [row] = await db.execute<{ id: number }>(
            sql`${query} RETURNING id`,
        );
        return row.id;
    }

    async function makeUser(name: string) {
        const user = await createUser({
            email: `${name}@virginia.edu`,
            computingId: name,
            firstName: "Test",
            lastName: "User",
        });
        return user!.id;
    }

    it("hides the user's data together and leaves other users' data alone", async () => {
        const gone = await makeUser(names[0]);
        const kept = await makeUser(names[1]);

        const [pair] = await db.execute<{
            course_id: number;
            instructor_id: number;
            semester_id: number;
            section_id: number;
            mnemonic: string;
            department_id: number;
        }>(sql`
            SELECT s.course_id, si.instructor_id, s.semester_id, s.id AS section_id,
                   sd.mnemonic, sd.department_id
            FROM section s
            JOIN section_instructor si ON si.section_id = s.id
            JOIN course c ON c.id = s.course_id
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            LIMIT 1
        `);
        const {
            course_id: course,
            instructor_id: instructor,
            semester_id: semester,
        } = pair;

        const review = (user: number) =>
            insertId(sql`
                INSERT INTO review (
                    text, instructor_rating, difficulty, recommendability, enjoyability,
                    hours_per_week, amount_reading, amount_writing, amount_group,
                    amount_homework, course_id, instructor_id, semester_id, user_id,
                    hidden, created, modified
                ) VALUES (
                    'deleteUser test', 3, 3, 3, 3, 1, 1, 0, 0, 0,
                    ${course}, ${instructor}, ${semester}, ${user}, true, now(), now()
                )
            `);
        const question = (user: number) =>
            insertId(sql`
                INSERT INTO question (text, created, course_id, instructor_id, user_id)
                VALUES ('q', now(), ${course}, ${instructor}, ${user})
            `);
        const answer = (questionId: number, user: number) =>
            insertId(sql`
                INSERT INTO answer (text, created, question_id, semester_id, user_id)
                VALUES ('a', now(), ${questionId}, ${semester}, ${user})
            `);
        const schedule = (user: number) =>
            insertId(sql`
                INSERT INTO schedule (name, semester_id, user_id)
                VALUES ('s', ${semester}, ${user})
            `);

        const goneReview = await review(gone);
        const keptReview = await review(kept);
        const goneQuestion = await question(gone);
        const keptQuestion = await question(kept);
        const goneAnswer = await answer(keptQuestion, gone);
        const orphanedAnswer = await answer(goneQuestion, kept);
        const keptAnswer = await answer(keptQuestion, kept);
        const goneSchedule = await schedule(gone);
        const keptSchedule = await schedule(kept);

        await db.execute(sql`
            INSERT INTO vote (value, review_id, user_id)
            VALUES (1, ${goneReview}, ${kept}), (1, ${keptReview}, ${gone}),
                   (1, ${keptReview}, ${kept})
        `);
        await db.execute(sql`
            INSERT INTO vote_question (value, question_id, user_id)
            VALUES (1, ${goneQuestion}, ${kept}), (1, ${keptQuestion}, ${gone}),
                   (1, ${keptQuestion}, ${kept})
        `);
        await db.execute(sql`
            INSERT INTO vote_answer (value, answer_id, user_id)
            VALUES (1, ${goneAnswer}, ${kept}), (1, ${orphanedAnswer}, ${kept}),
                   (1, ${keptAnswer}, ${gone}), (1, ${keptAnswer}, ${kept})
        `);
        await db.execute(sql`
            INSERT INTO schedule_bookmark (schedule_id, viewer_id)
            VALUES (${goneSchedule}, ${kept}), (${keptSchedule}, ${gone}),
                   (${keptSchedule}, ${kept})
        `);
        for (const id of [goneSchedule, keptSchedule]) {
            await db.execute(sql`
                INSERT INTO scheduled_course
                    (time, instructor_id, schedule_id, section_id, enrolled_units)
                VALUES ('', ${instructor}, ${id}, ${pair.section_id}, 3)
            `);
        }
        for (const id of [gone, kept]) {
            await db.execute(sql`
                INSERT INTO saved_course
                    (created, notes, rank, course_id, instructor_id, user_id)
                VALUES (now(), '', 1, ${course}, ${instructor}, ${id})
            `);
        }

        const rowsOf = async (id: number, where = sql`deleted_at IS NULL`) =>
            Object.fromEntries(
                await Promise.all(
                    tables.map(async ([table, column]) => [
                        table,
                        await count(
                            sql`${sql.identifier(table)} WHERE ${sql.identifier(column)} = ${id} AND ${where}`,
                        ),
                    ]),
                ),
            );
        const each = (n: number) =>
            Object.fromEntries(tables.map(([table]) => [table, n]));

        const [before] = await db.execute<Record<string, unknown>>(
            sql`SELECT * FROM review WHERE id = ${goneReview}`,
        );

        const affected = await deleteUser(gone);

        expect(await findUserByComputingId(names[0])).toBeNull();
        expect(await findUserByComputingId(names[1])).not.toBeNull();
        expect(await rowsOf(gone)).toEqual(each(0));
        expect(
            await rowsOf(
                gone,
                sql`deleted_at = (SELECT deleted_at FROM users WHERE id = ${gone})`,
            ),
        ).toEqual(each(1));
        expect(await rowsOf(kept)).toEqual({
            ...each(1),
            vote: 2,
            vote_answer: 3,
            vote_question: 2,
            schedule_bookmark: 2,
            answer: 2,
        });
        const [after] = await db.execute<Record<string, unknown>>(
            sql`SELECT * FROM review WHERE id = ${goneReview}`,
        );
        expect({ ...after, deleted_at: null }).toEqual(before);
        expect(await deleteUser(gone)).toEqual([]);

        const context = {
            courseId: course,
            instructorId: instructor,
            subdeptMnemonic: pair.mnemonic,
            deptId: pair.department_id,
        };
        expect(affected).toHaveLength(2);
        expect(affected).toEqual(
            expect.arrayContaining([
                { ...context, userId: String(gone) },
                { ...context, userId: String(kept) },
            ]),
        );
    });

    async function reviewablePair() {
        const [row] = await db.execute<{
            course_id: number;
            instructor_id: number;
            semester_id: number;
            mnemonic: string;
            number: number;
            department_id: number;
            last_name: string;
        }>(sql`
            SELECT c.id AS course_id, i.id AS instructor_id, s.semester_id,
                   sd.mnemonic, c.number, sd.department_id,
                   i.last_name
            FROM section s
            JOIN section_instructor si ON si.section_id = s.id
            JOIN instructor i ON i.id = si.instructor_id
            JOIN course c ON c.id = s.course_id
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE c.combined_mnemonic_number = 'SYS 2010'
            LIMIT 1
        `);
        return row;
    }

    const newReview = (
        pair: Awaited<ReturnType<typeof reviewablePair>>,
        userId: number,
        rating = 1,
    ) =>
        createReview({
            text: "A review from an account that will be deleted soon.",
            instructorRating: rating,
            difficulty: rating,
            recommendability: rating,
            enjoyability: rating,
            amountReading: 20,
            amountWriting: 20,
            amountGroup: 20,
            amountHomework: 20,
            courseId: pair.course_id,
            instructorId: pair.instructor_id,
            semesterId: pair.semester_id,
            userId,
        });

    it("leaves deleted reviews and votes out of every page", async () => {
        const kept = await makeUser(names[1]);
        const pair = await reviewablePair();
        const keptReview = (await newReview(pair, kept, 5))!;
        const { course_id: course, instructor_id: instructor } = pair;

        const pages = async () => {
            const { loadedAt: _, ...list } =
                await getPaginatedReviewsForCourseInstructor(
                    course,
                    instructor,
                );
            const home = (await loadHome({
                url: new URL("http://localhost/"),
                setHeaders: () => {},
            } as unknown as Parameters<typeof loadHome>[0])) as {
                spotlightReviews: unknown;
            };
            return {
                list,
                all: await getReviewsForCourseInstructor(course, instructor),
                stats: await getCourseInstructorReviewStats(course, instructor),
                mine: await getReviewsByUser(kept),
                course: await getCourseByMnemonicNumber(
                    pair.mnemonic,
                    pair.number,
                ),
                instructors: await getCourseInstructors(course, false),
                instructor: await getInstructorById(instructor),
                subdepartment: await listCoursesBySubdepartment(pair.mnemonic, {
                    latest: false,
                }),
                department: await listCoursesByDepartment(pair.department_id, {
                    latest: false,
                }),
                search: await searchCourses("SYS 2010"),
                searchInstructors: await searchInstructors(pair.last_name),
                browse: await advancedSearch({ query: "SYS 2010" }),
                home: home.spotlightReviews,
            };
        };
        const before = await pages();

        const gone = await makeUser(names[0]);
        const goneReview = (await newReview(pair, gone))!;
        await upsertVote(keptReview.id, gone, 1);
        await upsertVote(goneReview.id, kept, 1);
        const active = await pages();
        for (const page of Object.keys(before) as (keyof typeof before)[]) {
            expect(active[page], page).not.toEqual(before[page]);
        }

        await deleteUser(gone);
        const after = await pages();
        for (const page of Object.keys(before) as (keyof typeof before)[]) {
            expect(after[page], page).toEqual(before[page]);
        }

        expect(await getMePersonalization(gone)).toBeNull();
        expect(await upsertVote(goneReview.id, kept, -1)).toBeNull();
        expect(await clearVote(goneReview.id, kept)).toBeNull();
        expect(
            await count(
                sql`vote WHERE review_id = ${goneReview.id} AND user_id = ${kept} AND value = 1`,
            ),
        ).toBe(1);
        expect((await upsertVote(keptReview.id, kept, 1))?.sumVotes).toBe(1);
    });

    it("gives a new empty account to someone who signs up again", async () => {
        const gone = await makeUser(names[0]);
        const pair = await reviewablePair();
        await newReview(pair, gone);
        await updateUser(gone, { cognitoSub: "old-sub" });
        await deleteUser(gone);

        await saveSignup({
            email: `${names[0]}@virginia.edu`,
            computingId: names[0],
            firstName: "New",
            lastName: "Start",
        });

        const again = await findUserByComputingId(names[0]);
        expect(again).toMatchObject({
            firstName: "New",
            deletedAt: null,
            cognitoSub: null,
        });
        expect(again!.id).not.toBe(gone);
        expect((await getReviewsByUser(again!.id)).total).toBe(0);
        expect(
            await checkDuplicateReview(
                again!.id,
                pair.course_id,
                pair.instructor_id,
            ),
        ).toBe(false);
        expect(await findUserByCognitoSub("old-sub")).toMatchObject({
            id: gone,
            firstName: "Test",
            deletedAt: expect.any(String),
        });
    });

    it("remembers whether the login still has to be deleted", async () => {
        const gone = await makeUser(names[0]);
        await updateUser(gone, { cognitoSub: "old-sub" });
        await deleteUser(gone);
        expect(await findUserByCognitoSub("old-sub")).toMatchObject({
            loginDeletionPending: true,
        });
        await markLoginDeleted(gone);
        expect(await findUserByCognitoSub("old-sub")).toMatchObject({
            loginDeletionPending: false,
        });
    });

    it("rejects writes that were waiting while the account was deleted", async () => {
        const gone = await makeUser(names[0]);
        const pair = await reviewablePair();
        const kept = await makeUser(names[1]);
        const target = (await newReview(pair, kept))!;

        let writes: Promise<unknown[]>;
        await db.transaction(async (tx) => {
            await tx.execute(
                sql`SELECT 1 FROM users WHERE id = ${gone} FOR UPDATE`,
            );
            writes = Promise.all([
                newReview(pair, gone),
                upsertVote(target.id, gone, 1),
                updateUser(gone, { firstName: "Late" }),
            ]);
            await new Promise((resolve) => setTimeout(resolve, 300));
            await tx.execute(
                sql`UPDATE users SET deleted_at = now() WHERE id = ${gone}`,
            );
        });

        expect(await writes!).toEqual([null, null, false]);
        expect(await count(sql`review WHERE user_id = ${gone}`)).toBe(0);
        expect(await count(sql`vote WHERE user_id = ${gone}`)).toBe(0);
    });
});

describe("updateUser", () => {
    beforeEach(cleanup);

    it("only links a login when the account isn't linked to another", async () => {
        const user = await createUser({
            email: `${TEST_COMPUTING_ID}@virginia.edu`,
            computingId: TEST_COMPUTING_ID,
            firstName: "Test",
            lastName: "User",
        });
        const link = (sub: string, expected?: string) =>
            updateUser(user!.id, { cognitoSub: sub }, expected);

        expect(await link("first", "first")).toBe(true);
        expect(await link("second", "second")).toBe(false);
        expect((await findUserByCognitoSub("first"))?.id).toBe(user!.id);

        expect(await link("second")).toBe(true);
        expect(await findUserByCognitoSub("first")).toBeNull();
        expect(await link("first", "first")).toBe(false);
    });

    it("doesn't update an inactive account", async () => {
        const user = await createUser({
            email: `${TEST_COMPUTING_ID}@virginia.edu`,
            computingId: TEST_COMPUTING_ID,
            firstName: "Test",
            lastName: "User",
        });
        await db.execute(
            sql`UPDATE users SET is_active = false WHERE id = ${user!.id}`,
        );
        expect(await updateUser(user!.id, { firstName: "New" })).toBe(false);
    });
});
