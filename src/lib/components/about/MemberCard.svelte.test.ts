import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import MemberCard from "./MemberCard.svelte";

describe("MemberCard", () => {
    it("renders name and initials fallback when no image provided", async () => {
        await render(MemberCard, {
            name: "Michael Chen",
            initials: "MC",
            role: "Backend Developer",
            classYear: "2025",
        });

        await expect
            .element(page.getByText("Michael Chen"))
            .toBeInTheDocument();
        await expect.element(page.getByText("MC")).toBeInTheDocument();
    });

    it("renders image when imgSrc is provided", async () => {
        const screen = await render(MemberCard, {
            name: "Jane Smith",
            initials: "JS",
            imgSrc: "https://i.pravatar.cc/300?img=12",
            role: "Project Lead",
            classYear: "2024",
        });

        const img = screen.container.querySelector("img");
        expect(img).not.toBeNull();
        expect(img!.getAttribute("src")).toBe(
            "https://i.pravatar.cc/300?img=12",
        );
        expect(img!.getAttribute("alt")).toBe("Jane Smith");
    });

    it("renders role when provided", async () => {
        await render(MemberCard, {
            name: "Sarah Johnson",
            initials: "SJ",
            role: "Frontend Developer",
        });

        await expect
            .element(page.getByText("Frontend Developer"))
            .toBeInTheDocument();
    });

    it("does not render role paragraph when role is absent", async () => {
        const screen = await render(MemberCard, {
            name: "David Wilson",
            initials: "DW",
            classYear: "2025",
        });

        await expect
            .element(page.getByText("David Wilson"))
            .toBeInTheDocument();
        const paragraphs = screen.container.querySelectorAll("p");
        const roleP = Array.from(paragraphs).find(
            (p) =>
                p.classList.contains("text-sm") &&
                p.textContent?.trim() !== "" &&
                !p.textContent?.includes("Class of"),
        );
        expect(roleP).toBeUndefined();
    });

    it("renders class year with prefix", async () => {
        await render(MemberCard, {
            name: "Alex Lee",
            initials: "AL",
            classYear: "2026",
        });

        await expect
            .element(page.getByText("Class of 2026"))
            .toBeInTheDocument();
    });

    it("renders GitHub link with correct href and label (icon only, no @username text)", async () => {
        await render(MemberCard, {
            name: "Sarah Johnson",
            initials: "SJ",
            role: "Frontend Developer",
            githubUsername: "sarahjohnson",
        });

        const link = page.getByRole("link", {
            name: "Sarah Johnson on GitHub",
        });
        await expect.element(link).toBeInTheDocument();
        await expect
            .element(link)
            .toHaveAttribute("href", "https://github.com/sarahjohnson");
    });

    it("does not render GitHub link when githubUsername is absent", async () => {
        const screen = await render(MemberCard, {
            name: "Michael Chen",
            initials: "MC",
            role: "Backend Developer",
        });

        const links = screen.container.querySelectorAll("a");
        expect(links.length).toBe(0);
    });
});
