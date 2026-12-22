export const grades = [
    "A+",
    "A",
    "A-",
    "B+",
    "B",
    "B-",
    "C+",
    "C",
    "C-",
    "D+",
    "D",
    "D-",
    "F",
    "CR",
    "NC",
    "P",
    "W",
] as const;
export type EditableReview = {
    text: string;
    grade: string | null;
    instructorRating: number;
    difficulty: number;
    recommendability: number;
    enjoyability: number;
    amountReading: number;
    amountWriting: number;
    amountGroup: number;
    amountHomework: number;
};
