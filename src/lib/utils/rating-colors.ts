export type RatingScale = "rating" | "difficulty" | "gpa";

/**
 * Returns a Tailwind text-color utility string keyed to quality thresholds.
 *
 * rating:     >=4.0 success, >=3.0 warning, <3.0 danger
 * difficulty: <=2.5 success, <=3.5 warning, >3.5 danger  (lower is better/easier)
 * gpa:        >=3.7 success, >=3.4 warning, <3.4 danger
 * null ->     text-fg-subtle
 */
export function getRatingColorClass(
    value: number | null,
    scale: RatingScale,
): string {
    const quality = getRatingQuality(value, scale);
    switch (quality) {
        case "success":
            return "text-success";
        case "warning":
            return "text-warning";
        case "danger":
            return "text-danger";
        default:
            return "text-fg-subtle";
    }
}

/**
 * Returns the quality tier for a rating value on the given scale.
 * Useful for RatingBar fills and other color-coded indicators.
 *
 * rating:     >=4.0 success, >=3.0 warning, <3.0 danger
 * difficulty: <=2.5 success, <=3.5 warning, >3.5 danger  (lower is better/easier)
 * gpa:        >=3.7 success, >=3.4 warning, <3.4 danger
 * null ->     null
 */
export function getRatingQuality(
    value: number | null,
    scale: RatingScale,
): "success" | "warning" | "danger" | null {
    if (value === null) return null;

    switch (scale) {
        case "rating":
            if (value >= 4.0) return "success";
            if (value >= 3.0) return "warning";
            return "danger";
        case "difficulty":
            if (value <= 2.5) return "success";
            if (value <= 3.5) return "warning";
            return "danger";
        case "gpa":
            if (value >= 3.7) return "success";
            if (value >= 3.4) return "warning";
            return "danger";
    }
}
