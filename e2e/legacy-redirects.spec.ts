import { expect, test } from "@playwright/test";

const redirects = [
    ["/login", "/auth/login"],
    ["/cognito-callback", "/auth/callback"],
    ["/logout", "/auth/logout"],
    ["/reviews", "/profile/reviews"],
    ["/clubs", "/browse"],
    ["/clubs/12", "/browse"],
    ["/schedule/new", "/browse"],
    ["/course/cs/2100", "/CS/2100"],
    ["/course/1", "/CS/2100"],
    ["/course/1/3", "/CS/2100/3"],
    ["/course/1/3/sort=recent", "/CS/2100/3?sort=recent"],
];

for (const [path, location] of redirects) {
    test(`${path} goes straight to ${location}`, async ({ request }) => {
        for (const url of [path, `${path}/`]) {
            const response = await request.get(url, { maxRedirects: 0 });
            expect(response.status()).toBe(301);
            expect(response.headers().location).toBe(location);
        }
    });
}

for (const path of ["/course/999999", "/course/999999/3", "/course/1/3/x"]) {
    test(`${path} is not found`, async ({ request }) => {
        const response = await request.get(path, { maxRedirects: 0 });
        expect(response.status()).toBe(404);
    });
}
