import { afterEach, describe, expect, it, vi } from "vitest";
import * as clubs from "../../routes/(legacy)/clubs/[...path]/+server";
import * as cognitoCallback from "../../routes/(legacy)/cognito-callback/+server";
import * as course from "../../routes/(legacy)/course/[courseId=number]/+server";
import * as courseInstructor from "../../routes/(legacy)/course/[courseId=number]/[instructorId=number]/+server";
import * as sortedReviews from "../../routes/(legacy)/course/[courseId=number]/[instructorId=number]/sort=[sort]/+server";
import * as courseCode from "../../routes/(legacy)/course/[mnemonic=mnemonic]/[number=number]/+server";
import * as login from "../../routes/(legacy)/login/+server";
import * as logout from "../../routes/(legacy)/logout/+server";
import * as reviews from "../../routes/(legacy)/reviews/+server";
import * as schedule from "../../routes/(legacy)/schedule/[...path]/+server";

const { getCourseById } = vi.hoisted(() => ({ getCourseById: vi.fn() }));

vi.mock("$lib/server/db/queries", () => ({ getCourseById }));

async function open(
    route: { GET: unknown },
    params: Record<string, string> = {},
    search = "",
) {
    const GET = route.GET as (event: object) => Promise<Response>;
    const url = new URL(`http://localhost/old/${search}`);
    return (async () => GET({ url, params }))();
}

describe("legacy redirects", () => {
    afterEach(() => vi.resetAllMocks());

    it.each([
        ["/login", login, "/auth/login"],
        ["/cognito-callback", cognitoCallback, "/auth/callback"],
        ["/logout", logout, "/auth/logout"],
        ["/reviews", reviews, "/profile/reviews"],
    ])("%s keeps its query string", async (_path, route, location) => {
        await expect(open(route)).rejects.toMatchObject({
            status: 301,
            location,
        });
        await expect(open(route, {}, "?a=b&c=d")).rejects.toMatchObject({
            status: 301,
            location: `${location}?a=b&c=d`,
        });
    });

    it.each([
        ["/clubs", clubs],
        ["/schedule", schedule],
    ])("%s goes to browse", (_path, route) =>
        expect(open(route, { path: "12" }, "?a=b")).rejects.toMatchObject({
            status: 301,
            location: "/browse",
        }),
    );

    it("uppercases the subject in /course/<subject>/<number>", () =>
        expect(
            open(courseCode, { mnemonic: "cs", number: "2100" }),
        ).rejects.toMatchObject({ status: 301, location: "/CS/2100" }));

    it.each([
        ["/course/<id>", course, {}, "/CS/2100"],
        [
            "/course/<id>/<instructor>",
            courseInstructor,
            { instructorId: "3" },
            "/CS/2100/3",
        ],
        [
            "/course/<id>/<instructor>/sort=<order>",
            sortedReviews,
            { instructorId: "3", sort: "a b&c" },
            "/CS/2100/3?sort=a%20b%26c",
        ],
    ])("%s looks up the course", async (_path, route, params, location) => {
        getCourseById.mockResolvedValueOnce({ mnemonic: "CS", number: 2100 });
        await expect(
            open(route, { courseId: "1", ...params }),
        ).rejects.toMatchObject({ status: 301, location });
        expect(getCourseById).toHaveBeenCalledWith(1);

        getCourseById.mockResolvedValueOnce(null);
        await expect(
            open(route, { courseId: "9", ...params }),
        ).rejects.toMatchObject({ status: 404 });
    });
});
