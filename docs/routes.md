# sv-tcf3 Route Map + 301 Redirects (source of truth)

Mnemonic-first; subject code visible in URL. Canonical mnemonic = **UPPERCASE**.
Param matchers (`src/params/`): `mnemonic` = `/^[A-Z]{1,5}$/i` (normalize to upper in load),
`number` = `/^\d+$/`. Static route segments win over the bare `[mnemonic]` matcher.

## New route tree (CORE scope)

```
src/routes/
  +layout.svelte / +layout.server.ts     # AppLayout (Header+Footer), anonymous global data only
  +page.svelte / +page.server.ts          # / landing
  about/+page.svelte                       # /about
  privacy/+page.svelte  terms/+page.svelte # /privacy /terms
  browse/+page.svelte / .server.ts         # /browse (all schools grid + advanced search)
  search/+page.svelte / .server.ts         # /search?q=&page=
  department/[id=number]/+page.svelte/.server   # /department/7 — department aggregate (all subdepts' courses)
  # NOTE: subject/dept listing is the TOP-LEVEL mnemonic route /[mnemonic] below
  #       (e.g. /CS), NOT /browse/CS.
  [mnemonic=mnemonic]/[number=number]/+page.svelte/.server          # /CS/2100 course
  [mnemonic=mnemonic]/[number=number]/[instructorId=number]/...      # /CS/2100/456 course-instructor (?sort=)
  instructor/[instructorId=number]/+page.svelte/.server             # /instructor/456
  reviews/new/+page.svelte / .server.ts    # GET form (+ form action OR posts to /api/reviews)
  profile/+page.svelte / .server.ts        # /profile (+ form action)
  profile/reviews/+page.svelte/.server     # /profile/reviews (my reviews; was /reviews/)
  auth/login/+server.ts  auth/callback/+server.ts  auth/logout/+server.ts
  me/+server.ts                            # GET /me → per-user donut-hole JSON (uncached, private)
  api/reviews/+server.ts                       # POST create
  api/reviews/[reviewId]/vote/+server.ts       # POST {action:up|down|clear}
  api/reviews/check-duplicate/+server.ts       # POST
  api/reviews/check-zero-hours/+server.ts      # POST
  api/reviews/semesters/+server.ts             # GET ?course=
  api/reviews/instructors/+server.ts           # GET ?course=&semester=
  api/profile/+server.ts  api/profile/delete/+server.ts
```

## Browse term filtering

On `/browse`, selecting **Term** (`?semester=<semesterId>`) returns courses with
at least one section offered in that term, even if the course was taught again
afterward. It does not require the selected term to be the course's last-taught
term. For example, a course offered in both Spring and Fall remains eligible
when Spring is selected, even if Fall is its last-taught term.

Instructor, component, weekday, open-section, units, and time filters must match the **same section**
within the selected term. When no term is selected, these filters use each
course's last-taught term. Without a term or these section filters, browse search
is not restricted by semester. Minimum GPA uses historical course-level grade
averages and is not restricted to the selected term.

Course Number matches the entered digits anywhere in the course number, rather
than using fuzzy similarity: `31` matches `2131`, `3100`, and `3120`, while `2131`
does not match `2100` or `3100`. It searches the number itself, not the title or
subject code. A blank Course Number does not restrict results.

Component matches section types by case-insensitive substring (for example,
`Lab` matches both `Lab` and `Laboratory`). Selecting multiple weekdays matches
any selected day: Monday-only, Wednesday-only, and Monday/Wednesday sections all
qualify when Monday and Wednesday are selected. Discipline selection likewise
matches any selected discipline. Equal unit bounds are allowed for exact-credit
searches (for example, minimum 3 and maximum 3); only reversed bounds are rejected.
Time bounds still require the start time to be strictly earlier than the end time.

The browse integration tests cover historical-term inclusion, the last-taught
default, and combined section filters.

## 301 redirect table (routes in `src/routes/(legacy)/`)

Each old URL that changed shape has its own route, which works with or without
the trailing slash and goes straight to the new page. When only the slash
changes, SvelteKit removes it itself (`trailingSlash: "never"`) with a 308.

| Old Django URL                             | → 301 New                      | Notes                                        |
| ------------------------------------------ | ------------------------------ | -------------------------------------------- |
| `/course/<MN>/<num>/`                      | `/<MN>/<num>`                  | uppercase mnemonic                           |
| `/course/<id>/`                            | `/<MN>/<num>`                  | look up mnemonic+number from course_id       |
| `/course/<id>/<instr>/`                    | `/<MN>/<num>/<instr>`          | look up mnemonic+number from course_id       |
| `/course/<id>/<instr>/sort=<m>`            | `/<MN>/<num>/<instr>?sort=<m>` | path→query                                   |
| `/department/<id>/`                        | `/department/<id>` (real page) | redirect removed; served by department route |
| `/instructor/<id>/`                        | `/instructor/<id>`             | 308 from SvelteKit                           |
| `/reviews/`                                | `/profile/reviews`             |                                              |
| `/reviews/new/`                            | `/reviews/new`                 | 308 from SvelteKit                           |
| `/profile/`                                | `/profile`                     | 308 from SvelteKit                           |
| `/search/`                                 | `/search`                      | 308 from SvelteKit                           |
| `/login/`                                  | `/auth/login`                  |                                              |
| `/cognito-callback/`                       | `/auth/callback`               |                                              |
| `/logout/`                                 | `/auth/logout`                 | POST                                         |
| `/about/` `/privacy/` `/terms/` `/browse/` | same w/o slash                 | 308 from SvelteKit                           |
| clubs/_ schedule/_ (out of scope)          | `/browse`                      | preserve SEO juice; or 410 later             |

Q&A views (`new_question`, etc.) are **dead code** in Django (imported, no urlpatterns) — no redirect needed.

## Awkward cases (resolved)

- **Instructor** spans departments → no mnemonic; stays `/instructor/[id]` (numeric matcher disambiguates from `[mnemonic]`).
- **Department vs subdepartment**: `/browse/[mnemonic]` matches a subdepartment mnemonic (e.g. CS). Multi-subdept
  departments enumerate within the school grid on `/browse`.
- **sort** was a path segment → now `?sort=` query (standard).
