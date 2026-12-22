import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as relations from "./relations";
import { env } from "$env/dynamic/private";
import { Resource } from "sst";

function connectionString() {
    if (env.DATABASE_URL) return env.DATABASE_URL;

    // SST links the RDS connection fields into the Lambda environment through
    // Resource. Keeping this fallback here preserves local Docker and test use.
    const resource = (
        Resource as unknown as Record<
            string,
            {
                host?: string;
                username?: string;
                password?: string;
                database?: string;
                port?: number;
            }
        >
    ).Database;
    if (
        !resource?.host ||
        !resource?.username ||
        !resource?.password ||
        !resource?.database
    ) {
        throw new Error(
            "DATABASE_URL is not set and SST Database is not linked",
        );
    }
    return `postgres://${encodeURIComponent(resource.username)}:${encodeURIComponent(resource.password)}@${resource.host}:${resource.port ?? 5432}/${resource.database}`;
}

const client = postgres(connectionString(), { max: 5, idle_timeout: 20 });

export const db = drizzle(client, {
    schema: { ...schema, ...relations },
    casing: "snake_case",
});
