/**
 * User queries — data access for syncing Cognito identities to `users` rows.
 */
import { and, eq, isNull, or, sql } from "drizzle-orm";
import { db } from "../index";
import {
    answers,
    questions,
    reviews,
    savedCourses,
    scheduleBookmarks,
    schedules,
    users,
    voteAnswers,
    voteQuestions,
    votes,
} from "../schema";
import type { ReviewWriteContext } from "$lib/server/cache/tags";

export type UserRow = typeof users.$inferSelect;
export type NewUser = Pick<
    UserRow,
    "email" | "computingId" | "firstName" | "lastName"
>;
export type UserUpdate = Partial<
    Pick<
        UserRow,
        "email" | "firstName" | "lastName" | "lastLogin" | "cognitoSub"
    >
>;

/** Find the user with this computing ID, or null if there is none. */
export async function findUserByComputingId(
    computingId: string,
): Promise<UserRow | null> {
    const [user] = await db
        .select()
        .from(users)
        .where(and(eq(users.computingId, computingId), isNull(users.deletedAt)))
        .limit(1);
    return user ?? null;
}

export async function findUserByCognitoSub(
    cognitoSub: string,
): Promise<UserRow | null> {
    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.cognitoSub, cognitoSub))
        .limit(1);
    return user ?? null;
}

/** Update a user's synced attributes. */
export async function updateUser(
    id: number,
    updates: UserUpdate,
    expectedSub?: string,
): Promise<boolean> {
    const updated = await db
        .update(users)
        .set(updates)
        .where(
            and(
                eq(users.id, id),
                eq(users.isActive, true),
                isNull(users.deletedAt),
                expectedSub === undefined
                    ? undefined
                    : or(
                          isNull(users.cognitoSub),
                          eq(users.cognitoSub, expectedSub),
                      ),
            ),
        )
        .returning({ id: users.id });
    return updated.length > 0;
}

/** Insert a user and return the new row, or null if nothing was inserted. */
export async function createUser(
    values: NewUser & { cognitoSub?: string },
): Promise<UserRow | null> {
    const [user] = await db
        .insert(users)
        .values({ ...newUserRow(values), lastLogin: new Date().toISOString() })
        .returning();
    return user ?? null;
}

export async function saveSignup(values: NewUser): Promise<void> {
    await db
        .insert(users)
        .values(newUserRow(values))
        .onConflictDoUpdate({
            target: users.computingId,
            targetWhere: isNull(users.deletedAt),
            set: { firstName: values.firstName, lastName: values.lastName },
            setWhere: or(
                isNull(users.lastLogin),
                and(eq(users.firstName, ""), eq(users.lastName, "")),
            ),
        });
}

function newUserRow(values: NewUser): typeof users.$inferInsert {
    return {
        ...values,
        username: values.computingId,
        password: "", // not used — auth is via Cognito
        isSuperuser: false,
        isStaff: false,
        isActive: true,
        dateJoined: new Date().toISOString(),
    };
}

const USER_CONTENT = [
    reviews,
    votes,
    savedCourses,
    questions,
    answers,
    voteQuestions,
    voteAnswers,
    schedules,
];

export async function deleteUser(id: number): Promise<ReviewWriteContext[]> {
    return db.transaction(async (tx) => {
        const [user] = await tx
            .select({ id: users.id })
            .from(users)
            .where(and(eq(users.id, id), isNull(users.deletedAt)))
            .for("update");
        if (!user) return [];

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
            WHERE r.deleted_at IS NULL
              AND (r.user_id = ${id}
               OR r.id IN (SELECT review_id FROM vote WHERE user_id = ${id}))
            ORDER BY own DESC
        `);

        const deletedAt = sql`now()`;
        for (const table of USER_CONTENT) {
            await tx
                .update(table)
                .set({ deletedAt })
                .where(eq(table.userId, id));
        }
        await tx
            .update(scheduleBookmarks)
            .set({ deletedAt })
            .where(eq(scheduleBookmarks.viewerId, id));
        await tx
            .update(users)
            .set({ deletedAt, loginDeletionPending: true })
            .where(eq(users.id, id));

        return affected.map((row) => ({
            courseId: row.course_id,
            instructorId: row.instructor_id,
            subdeptMnemonic: row.mnemonic,
            deptId: row.department_id,
            userId: String(row.user_id),
        }));
    });
}

export async function markLoginDeleted(id: number): Promise<void> {
    await db
        .update(users)
        .set({ loginDeletionPending: false })
        .where(eq(users.id, id));
}
