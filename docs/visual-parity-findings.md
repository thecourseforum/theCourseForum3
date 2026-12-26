# Visual parity findings (from side-by-side screenshots vs tcf2)

Captured tcf2 (Django, real data) at :8010 vs sv-tcf3 at :5173. Landing, browse, search
are **matches**. Remaining gaps are concentrated on the course + course-instructor pages.

## Course page (`/[mnemonic]/[number]`) — tcf2: course/course.html + course.css

1. **Course-code heading is BLUE** in tcf2 (`color: var(--primary)`, the blue-500). Ours renders it
   in default `--fg` (black/near-black). Fix: make the `<h1>` course code blue (text-primary).
2. **Course Description is wrapped in a bordered/elevated card** in tcf2 (white card, border, radius, padding).
   Ours renders the description as bare text with no card. Fix: wrap the description section in
   bg-bg-elevated border border-border rounded-xl p-5.
3. **Real description prose missing** — ours shows the placeholder line "CS 2100: Data Structures and Algorithms 1"
   instead of the actual `course.description` text (tcf2 shows the full paragraph incl. "A second course in computing…").
   Fix: render `course.description` (the load fn must return it; verify the query selects description).
4. **Instructor row missing time pills** — tcf2's instructor row shows the section meeting times as little
   pill badges (e.g. "mowefr 11:00am - 11:50am") next to the name. Ours shows only name + "Fall 2025".
   Fix: pass/display the section times as pill badges in InstructorCard (the data exists on sections).

## Course-instructor page (`/[m]/[n]/[id]`) — tcf2: courses/course_instructor.html + course_instructor(\_grades).css

5. **Stat trio (Rating/Difficulty/GPA) is integrated into the LEFT panel** in tcf2 — it sits in a single
   bordered card, the 3 numbers in a row across the TOP of that card, with the rating-breakdown bars
   (Instructor/Enjoyability/Difficulty/Recommend + Reading/Writing/Group/Other + Total Hours) stacked
   BELOW them, all in the SAME card. The Grade Distribution pie is the RIGHT column of a 2-col grid.
   Ours renders the stat trio as 3 separate big floating cards ABOVE a separate Ratings panel + grade card.
   Fix: restructure to tcf2's 2-column layout — left card = {stat trio row on top, rating bars below};
   right card = grade distribution (pie + Average GPA + Students Measured). Use a `lg:grid-cols-2` grid.
6. **Course-code heading blue** (same as #1) — the "CS 2100" portion of the header should be blue.

## Cross-cutting

- The "course code in blue" treatment recurs (course header, course-instructor header). tcf2 uses
  `--primary` for the mnemonic+number on these pages. Apply consistently.
- Otherwise surfaces/cards/font/footer/search/browse are matching after the base-layer + surface passes.
