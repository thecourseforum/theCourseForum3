/**
 * User queries — data access for syncing Cognito identities to `users` rows.
 */
import { eq } from "drizzle-orm";
import { db } from "../index";
import { users } from "../schema";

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
