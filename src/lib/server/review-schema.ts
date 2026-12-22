import { z } from "zod";
import { grades } from "$lib/review";
export const createReviewSchema = z.object({
    grade: z.enum(grades).nullable().optional(),
    text: z.string().min(200).max(5000),
    instructorRating: z.number().int().min(1).max(5),
    difficulty: z.number().int().min(1).max(5),
    recommendability: z.number().int().min(1).max(5),
    enjoyability: z.number().int().min(1).max(5),
    hoursPerWeek: z.number().int().min(0).max(80),
    amountReading: z.number().int().min(0).max(20),
    amountWriting: z.number().int().min(0).max(20),
    amountGroup: z.number().int().min(0).max(20),
    amountHomework: z.number().int().min(0).max(20),
    courseId: z.number().int().positive(),
    instructorId: z.number().int().positive(),
    semesterId: z.number().int().positive(),
});
