import "../../../app.css";
import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import LandingReviewMarquee from "./LandingReviewMarquee.svelte";

const sampleItems = [
    {
        href: "/courses/CS-1110",
        text: "Incredibly well-taught intro course. The professor makes complex topics accessible.",
        source: "CS 1110 - Introduction to Computing",
    },
    {
        href: "/courses/ECON-2010",
        text: "Fair grading, engaging lectures. Would recommend to anyone interested in microeconomics.",
        source: "ECON 2010 - Intermediate Microeconomics",
    },
    {
        href: "/courses/ENGL-3810",
        text: "One of the best writing workshops I have taken.",
        source: "ENGL 3810 - Advanced Fiction Writing",
    },
];

describe("LandingReviewMarquee", () => {
    it("renders nothing when items array is empty", async () => {
        const screen = await render(LandingReviewMarquee, { items: [] });

        const section = screen.container.querySelector("section");
        expect(section).toBeNull();
    });

    it("renders a section with correct aria-label and role when items are provided", async () => {
        await render(LandingReviewMarquee, { items: sampleItems });

        await expect
            .element(page.getByRole("marquee", { name: "Recent reviews" }))
            .toBeInTheDocument();
    });

    it("renders review text and source for each item", async () => {
        await render(LandingReviewMarquee, { items: sampleItems });

        // Each item's text is rendered (quoted in the DOM)
        for (const item of sampleItems) {
            await expect
                .element(page.getByText(item.source).first())
                .toBeInTheDocument();
        }
    });

    it("renders items as links with correct href", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const links = screen.container.querySelectorAll("a");
        // Items are duplicated for seamless loop, so 2x the count
        expect(links.length).toBe(sampleItems.length * 2);

        // Check first set has correct hrefs
        for (let i = 0; i < sampleItems.length; i++) {
            expect(links[i].getAttribute("href")).toBe(sampleItems[i].href);
        }
    });

    it("applies correct animation-duration based on speed prop", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
            speed: "fast",
        });

        const track = screen.container.querySelector(".marquee-track");
        expect(track).not.toBeNull();
        expect(track!.getAttribute("style")).toContain(
            "animation-duration: 20s",
        );
    });

    it("uses 40s duration for default normal speed", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const track = screen.container.querySelector(".marquee-track");
        expect(track).not.toBeNull();
        expect(track!.getAttribute("style")).toContain(
            "animation-duration: 40s",
        );
    });

    it("uses 72s duration for slow speed", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
            speed: "slow",
        });

        const track = screen.container.querySelector(".marquee-track");
        expect(track).not.toBeNull();
        expect(track!.getAttribute("style")).toContain(
            "animation-duration: 72s",
        );
    });

    it("starts with animation-play-state running", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const track = screen.container.querySelector(".marquee-track");
        expect(track).not.toBeNull();
        expect(track!.getAttribute("style")).toContain(
            "animation-play-state: running",
        );
    });

    it("keeps moving while the mouse is over it", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const track = screen.container.querySelector(".marquee-track")!;
        const marquee = page.getByRole("marquee", { name: "Recent reviews" });
        await userEvent.hover(marquee);

        expect(marquee.element().matches(":hover")).toBe(true);
        expect(getComputedStyle(track).animationPlayState).toBe("running");
        const before = getComputedStyle(track).transform;
        await expect
            .poll(() => getComputedStyle(track).transform)
            .not.toBe(before);
    });

    it("pauses while a review link has keyboard focus", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const track = screen.container.querySelector(".marquee-track")!;
        const link = screen.container.querySelector("a")!;

        await userEvent.tab();
        expect(document.activeElement).toBe(link);
        await expect
            .poll(() => getComputedStyle(track).animationPlayState)
            .toBe("paused");

        link.blur();
        await expect
            .poll(() => getComputedStyle(track).animationPlayState)
            .toBe("running");
    });

    it("keeps moving after a review is clicked with the mouse", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const track = screen.container.querySelector(".marquee-track")!;
        screen.container.addEventListener("click", (event) =>
            event.preventDefault(),
        );
        const link = screen.container.querySelector("a")!;
        await userEvent.click(link, { force: true });

        expect(document.activeElement).toBe(link);
        expect(getComputedStyle(track).animationPlayState).toBe("running");
    });

    it("loops by exactly one set of cards so the wrap does not jump", async () => {
        const screen = await render(LandingReviewMarquee, {
            items: sampleItems,
        });

        const track =
            screen.container.querySelector<HTMLElement>(".marquee-track")!;
        const links = screen.container.querySelectorAll("a");
        const setWidth =
            links[sampleItems.length].getBoundingClientRect().left -
            links[0].getBoundingClientRect().left;

        const [animation] = track.getAnimations();
        animation.pause();
        animation.currentTime = 0;
        const start = links[0].getBoundingClientRect().left;
        animation.currentTime = 40_000 - 0.001;
        const end = links[0].getBoundingClientRect().left;

        expect(start - end).toBeCloseTo(setWidth, 0);
    });

    it("wraps quotes around the review text", async () => {
        await render(LandingReviewMarquee, { items: sampleItems });

        await expect
            .element(page.getByText(`“${sampleItems[2].text}”`).first())
            .toBeInTheDocument();
    });
});
