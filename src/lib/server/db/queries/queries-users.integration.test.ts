/**
 * Integration tests for user queries (findUserByComputingId, createUser,
 * updateUser). Seed: Alice has computing ID abc1de.
 */
import { describe, it, expect, afterAll } from "vitest";
import { findUserByComputingId, createUser, updateUser } from "./users";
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
            username: TEST_COMPUTING_ID,
            email: `${TEST_COMPUTING_ID}@virginia.edu`,
            computingId: TEST_COMPUTING_ID,
            firstName: "Test",
            lastName: "User",
            password: "",
            isSuperuser: false,
            isStaff: false,
            isActive: true,
            dateJoined: new Date().toISOString(),
        });
        expect(created?.computingId).toBe(TEST_COMPUTING_ID);

        await updateUser(created!.id, { firstName: "Renamed" });

        const found = await findUserByComputingId(TEST_COMPUTING_ID);
        expect(found?.id).toBe(created!.id);
        expect(found?.firstName).toBe("Renamed");
    });
});
