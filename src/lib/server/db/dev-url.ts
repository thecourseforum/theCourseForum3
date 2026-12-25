export const LOCAL_DATABASE_URL = "postgres://tcf:tcf@localhost:5432/tcf";

export function databaseUrlForTool(env: NodeJS.ProcessEnv): string {
    if (env.DATABASE_URL) return env.DATABASE_URL;
    if (env.CI || env.NODE_ENV === "production" || env.NODE_ENV === "test") {
        throw new Error("DATABASE_URL is not set");
    }
    return LOCAL_DATABASE_URL;
}
