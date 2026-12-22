import { expect, it, vi } from "vitest";
import { PATCH } from "../../routes/api/reviews/[reviewId]/+server";
import { updateReview } from "./db/queries/mutations";
import { purgeTags } from "./cache";

vi.mock("./db/queries/mutations", () => ({ updateReview: vi.fn() }));
vi.mock("./cache", () => ({
    purgeTags: vi.fn(),
    setPrivateNoStore: vi.fn(),
    tagsForReviewWrite: vi.fn(({ instructorId }) => [
        "course:1",
        "instructor:" + instructorId,
    ]),
}));

const answers = {
    text: "Excellent lectures. ".repeat(12),
    grade: null,
    semesterId: 2,
    instructorId: 3,
    instructorRating: 5,
    difficulty: 3,
    enjoyability: 4,
    recommendability: 4,
    amountReading: 1,
    amountWriting: 0,
    amountGroup: 1,
    amountHomework: 2,
};
function save(
    body: object,
    userId: number | null = 7,
    origin = "https://example.com",
) {
    const url = new URL("https://example.com/api/reviews/10");
    return PATCH({
        url,
        params: { reviewId: "10" },
        locals: { user: userId ? { id: userId } : null },
        request: new Request(url, {
            method: "PATCH",
            headers: { origin },
            body: JSON.stringify(body),
        }),
        setHeaders: vi.fn(),
    } as unknown as Parameters<typeof PATCH>[0]);
}

it("rejects signed-out and cross-origin edits before writing", async () => {
    await expect(save(answers, null)).rejects.toMatchObject({ status: 401 });
    await expect(
        save(answers, 7, "https://other.example"),
    ).rejects.toMatchObject({ status: 403 });
    expect(updateReview).not.toHaveBeenCalled();
});
it("rejects invalid ratings and attempts to move a review", async () => {
    for (const field of [
        { difficulty: 6 },
        { courseId: 5 },
        { instructorId: 0 },
        { text: "short" },
        { grade: "X" },
    ]) {
        await expect(save({ ...answers, ...field })).rejects.toMatchObject({
            status: 400,
        });
    }
    expect(updateReview).not.toHaveBeenCalled();
});
it("uses the session owner and purges after a successful edit", async () => {
    vi.mocked(updateReview).mockResolvedValueOnce({
        courseId: 1,
        instructorId: 3,
        previousInstructorId: 2,
        deptId: 4,
        subdeptMnemonic: "CS",
    });
    expect((await save(answers)).status).toBe(200);
    expect(updateReview).toHaveBeenCalledWith(10, 7, answers);
    expect(purgeTags).toHaveBeenCalledWith([
        "course:1",
        "instructor:3",
        "instructor:2",
    ]);
});

it("reports duplicate destinations", async () => {
    vi.mocked(updateReview).mockResolvedValueOnce("duplicate");
    await expect(save(answers)).rejects.toMatchObject({ status: 409 });
});
