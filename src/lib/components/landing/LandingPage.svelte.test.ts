import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import type {} from "@vitest/browser-playwright";
import { cdp, page } from "vitest/browser";
import LandingPage from "./LandingPage.svelte";

const sampleReviews = [
    {
        href: "/CS/2150/42",
        text: "Excellent course that covers data structures in depth.",
        source: "CS 2150 · John Smith",
    },
    {
        href: "/ECON/2010/7",
        text: "Professor explains concepts clearly and the exams are fair.",
        source: "ECON 2010 · Jane Doe",
    },
];

describe("LandingPage", () => {
    it("shows theCourseForum heading and tagline in course mode", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
        });

        await expect
            .element(page.getByText("theCourseForum"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("connecting you to the courses you love."))
            .toBeInTheDocument();
    });

    it("shows club tagline in club mode", async () => {
        await render(LandingPage, {
            modeNoun: "club",
            spotlightReviews: [],
        });

        await expect
            .element(page.getByText("connecting you to the clubs you love."))
            .toBeInTheDocument();
    });

    it("renders course mode feature cards with correct titles", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
        });

        await expect
            .element(page.getByRole("heading", { name: "Browse" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Write a Review" }))
            .toBeInTheDocument();
    });

    it("renders club mode with correct feature cards", async () => {
        await render(LandingPage, {
            modeNoun: "club",
            spotlightReviews: [],
        });

        await expect
            .element(page.getByRole("heading", { name: "Browse" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("heading", { name: "Write a Review" }))
            .toBeInTheDocument();
    });

    it.each(["course", "club"] as const)(
        "fills the features row with two equal cards in %s mode",
        async (modeNoun) => {
            await page.viewport(1440, 900);
            const screen = await render(LandingPage, {
                modeNoun,
                spotlightReviews: [],
            });

            const section = screen.container.querySelector(
                'section[aria-label="Features"]',
            )!;
            const row = section.getBoundingClientRect();
            const cards = Array.from(section.children).map((card) =>
                card.getBoundingClientRect(),
            );

            expect(cards).toHaveLength(2);
            expect(cards[0].top).toBeCloseTo(cards[1].top, 0);
            expect(cards[0].width).toBeCloseTo(cards[1].width, 0);
            expect(cards[0].left).toBeCloseTo(row.left, 0);
            expect(cards[1].right).toBeCloseTo(row.right, 0);
        },
    );

    it("renders spotlight reviews section when reviews provided", async () => {
        const screen = await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: sampleReviews,
        });

        // Marquee duplicates items for seamless scrolling, so use querySelector
        const reviewText = screen.container.querySelector("p.line-clamp-5");
        expect(reviewText).not.toBeNull();
        expect(reviewText!.textContent).toContain("Excellent course");
        // Verify source labels are present
        const paragraphs = screen.container.querySelectorAll(
            '[role="marquee"] a p',
        );
        const sources = Array.from(paragraphs).map((el) => el.textContent);
        expect(sources).toContain("CS 2150 · John Smith");
    });

    it("does not render spotlight section when reviews array is empty", async () => {
        await render(LandingPage, {
            modeNoun: "course",
            spotlightReviews: [],
        });

        // Spotlight section should not be present
        const section = page.getByRole("region", { name: "Recent reviews" });
        await expect.element(section).not.toBeInTheDocument();
    });

    it.each([320, 390])(
        "fits the review cards and their focus rings at %ipx with reduced motion",
        async (width) => {
            const setMotion = (value: string) =>
                cdp().send("Emulation.setEmulatedMedia", {
                    features: [{ name: "prefers-reduced-motion", value }],
                });
            await page.viewport(width, 800);
            await setMotion("reduce");
            try {
                const screen = await render(LandingPage, {
                    spotlightReviews: [
                        {
                            href: "/CS/2150/1",
                            text: "Excellent course, but the labs take a long time every week.",
                            source: "CS 2150 · John Smith",
                        },
                    ],
                });

                const marquee =
                    screen.container.querySelector('[role="marquee"]')!;
                const card = marquee
                    .querySelector("a")!
                    .getBoundingClientRect();
                const area = marquee.getBoundingClientRect();
                expect(card.left).toBeGreaterThanOrEqual(area.left);
                expect(card.right).toBeLessThanOrEqual(area.right);
                expect(getComputedStyle(marquee).overflow).toBe("visible");
                expect(
                    document.documentElement.scrollWidth,
                ).toBeLessThanOrEqual(width);
            } finally {
                await setMotion("");
                await page.viewport(414, 896);
            }
        },
    );
});
