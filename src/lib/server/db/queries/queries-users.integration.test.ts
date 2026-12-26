/**
 * Integration tests for user queries (findUserByComputingId, createUser,
 * updateUser, deleteUser). Seed: Alice has computing ID abc1de.
 */
import { describe, it, expect, afterAll, afterEach, beforeEach } from "vitest";
import {
    findUserByComputingId,
    createUser,
    saveSignup,
    updateUser,
    deleteUser,
} from "./users";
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

    afterEach(async () => {
        for (const name of names) {
            const user = await findUserByComputingId(name);
            if (user) await deleteUser(user.id);
        }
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

    it("removes the user's data and leaves other users' data alone", async () => {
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

        const tables = [
            ["review", "user_id"],
            ["question", "user_id"],
            ["answer", "user_id"],
            ["vote", "user_id"],
            ["vote_question", "user_id"],
            ["vote_answer", "user_id"],
            ["schedule", "user_id"],
            ["schedule_bookmark", "viewer_id"],
            ["saved_course", "user_id"],
        ];
        const rowsOf = async (id: number) =>
            Object.fromEntries(
                await Promise.all(
                    tables.map(async ([table, column]) => [
                        table,
                        await count(
                            sql`${sql.identifier(table)} WHERE ${sql.identifier(column)} = ${id}`,
                        ),
                    ]),
                ),
            );

        await expect(
            deleteUser(gone, async () => {
                throw new Error("login not deleted");
            }),
        ).rejects.toThrow("login not deleted");
        expect(await rowsOf(gone)).toEqual(
            Object.fromEntries(tables.map(([table]) => [table, 1])),
        );

        const affected = await deleteUser(gone);

        expect(await findUserByComputingId(names[0])).toBeNull();
        expect(await findUserByComputingId(names[1])).not.toBeNull();
        expect(await rowsOf(gone)).toEqual(
            Object.fromEntries(tables.map(([table]) => [table, 0])),
        );
        expect(await rowsOf(kept)).toEqual(
            Object.fromEntries(tables.map(([table]) => [table, 1])),
        );
        expect(
            await count(
                sql`scheduled_course WHERE schedule_id IN (${goneSchedule}, ${keptSchedule})`,
            ),
        ).toBe(1);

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
});
