/**
 * User queries — data access for syncing Cognito identities to `users` rows.
 */
import { eq, sql } from "drizzle-orm";
import { db } from "../index";
import { users } from "../schema";
import type { ReviewWriteContext } from "$lib/server/cache/tags";

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
export type UserUpdate = Partial<
    Pick<UserRow, "email" | "firstName" | "lastName" | "lastLogin">
>;

/** Find the user with this computing ID, or null if there is none. */
export async function findUserByComputingId(
    computingId: string,
): Promise<UserRow | null> {
    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.computingId, computingId))
        .limit(1);
    return user ?? null;
}

/** Update a user's synced attributes. */
export async function updateUser(
    id: number,
    updates: UserUpdate,
): Promise<void> {
    await db.update(users).set(updates).where(eq(users.id, id));
}

/** Insert a user and return the new row, or null if nothing was inserted. */
export async function createUser(values: NewUserRow): Promise<UserRow | null> {
    const [user] = await db.insert(users).values(values).returning();
    return user ?? null;
}

export async function deleteUser(
    id: number,
    beforeCommit?: () => Promise<void>,
): Promise<ReviewWriteContext[]> {
    return db.transaction(async (tx) => {
        await tx.execute(sql`SELECT 1 FROM users WHERE id = ${id} FOR UPDATE`);
        await tx.execute(
            sql`SELECT 1 FROM review WHERE user_id = ${id} FOR UPDATE`,
        );

        const affected = await tx.execute<{
            course_id: number;
            instructor_id: number;
            mnemonic: string;
            department_id: number;
            user_id: number;
        }>(sql`
            SELECT DISTINCT
                r.course_id, r.instructor_id, sd.mnemonic, sd.department_id, r.user_id,
                r.user_id = ${id} AS own
            FROM review r
            JOIN course c ON c.id = r.course_id
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            WHERE r.user_id = ${id}
               OR r.id IN (SELECT review_id FROM vote WHERE user_id = ${id})
            ORDER BY own DESC
        `);

        const ownQuestions = sql`(SELECT id FROM question WHERE user_id = ${id})`;
        const ownSchedules = sql`(SELECT id FROM schedule WHERE user_id = ${id})`;

        await tx.execute(sql`
            DELETE FROM vote_answer
            WHERE user_id = ${id}
               OR answer_id IN (
                   SELECT id FROM answer
                   WHERE user_id = ${id} OR question_id IN ${ownQuestions}
               )
        `);
        await tx.execute(sql`
            DELETE FROM answer
            WHERE user_id = ${id} OR question_id IN ${ownQuestions}
        `);
        await tx.execute(sql`
            DELETE FROM vote_question
            WHERE user_id = ${id} OR question_id IN ${ownQuestions}
        `);
        await tx.execute(sql`DELETE FROM question WHERE user_id = ${id}`);

        await tx.execute(sql`
            DELETE FROM schedule_bookmark
            WHERE viewer_id = ${id} OR schedule_id IN ${ownSchedules}
        `);
        await tx.execute(
            sql`DELETE FROM scheduled_course WHERE schedule_id IN ${ownSchedules}`,
        );
        await tx.execute(sql`DELETE FROM schedule WHERE user_id = ${id}`);
        await tx.execute(sql`DELETE FROM saved_course WHERE user_id = ${id}`);

        await tx.execute(sql`
            DELETE FROM vote
            WHERE user_id = ${id}
               OR review_id IN (SELECT id FROM review WHERE user_id = ${id})
        `);
        await tx.execute(sql`DELETE FROM review WHERE user_id = ${id}`);
        await tx.delete(users).where(eq(users.id, id));
        await beforeCommit?.();

        return affected.map((row) => ({
            courseId: row.course_id,
            instructorId: row.instructor_id,
            subdeptMnemonic: row.mnemonic,
            deptId: row.department_id,
            userId: String(row.user_id),
        }));
    });
}
