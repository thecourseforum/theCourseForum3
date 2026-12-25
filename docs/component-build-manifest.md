# Component Build Manifest -- sv-tcf3 SvelteKit Rewrite

> Single source of truth for parallel coding agents. Every component listed here
> lives under `src/lib/components/{directory}/`. Build in tier order (P0 first).

---

## 1. Deduped Component List by Directory

### `lib/components/ui/`

| #   | Name                     | Purpose                                                                                         | Props (TS)                                                                                                                                                                                                                                                  | composedOf                 | Personalization | Stories                                                                                                                                                          |
| --- | ------------------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Icon**                 | Inline SVG wrapper for a Lucide icon component with configurable size and color inheritance     | `icon: LucideIcon; size: 'xs' \| 'sm' \| 'md' \| 'lg' \| number; class?: string; label?: string`                                                                                                                                                            | --                         | NONE            | SearchIcon, UserIcon, ChevronDown, MoonSun, SocialIcons, AllSizes                                                                                                |
| 2   | **Button**               | Clickable action element (button or anchor) with variants, sizes, loading state, icon-only mode | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'accent' \| 'danger' \| 'link'; size: 'sm' \| 'md' \| 'lg' \| 'xl'; href?: string; disabled?: boolean; loading?: boolean; fullWidth?: boolean; iconOnly?: boolean; type?: 'button' \| 'submit' \| 'reset'` | Icon                       | NONE            | PrimaryDefault, PrimaryLoading, SecondaryOutlined, GhostMinimal, DangerDestructive, IconOnlySmall, FullWidthLarge, LinkVariant, DisabledState, AccentHighlighted |
| 3   | **Badge**                | Small inline status/label indicator with semantic color variants                                | `variant: 'default' \| 'primary' \| 'accent' \| 'success' \| 'warning' \| 'danger'; children: Snippet`                                                                                                                                                      | --                         | NONE            | DefaultNeutral, PrimaryBlue, AccentOrange, SuccessGreen, WarningYellow, DangerRed, DarkModeVariants                                                              |
| 4   | **Alert**                | Dismissible or static notification banner with icon, title, and description                     | `variant: 'info' \| 'success' \| 'warning' \| 'danger'; title?: string; description: string; dismissible?: boolean`                                                                                                                                         | Icon                       | NONE            | InfoDefault, SuccessWithTitle, WarningDismissible, DangerError, LongDescription, DarkMode                                                                        |
| 5   | **Breadcrumb**           | Horizontal navigation trail with linked ancestors and current page label                        | `items: Array<{ label: string; href?: string }>`                                                                                                                                                                                                            | --                         | NONE            | SingleCurrent, TwoLevels, ThreeLevels, LongLabels, HoverState                                                                                                    |
| 6   | **Pagination**           | Page navigation bar with first/prev/next/last, numbered buttons, ellipsis                       | `currentPage: number; totalPages: number; baseHref: string; anchor?: string; ariaLabel: string; onPageChange: (page: number) => void`                                                                                                                       | --                         | NONE            | HiddenSinglePage, FirstPageActive, MiddlePageWithEllipsis, LastPageActive, FewPagesNoEllipsis, ManyPages                                                         |
| 7   | **Modal**                | Centered dialog overlay with backdrop, header/body/footer slots, focus trap                     | `open: boolean; id: string; title?: string; size: 'sm' \| 'default' \| 'lg' \| 'xl' \| 'full'; closeOnBackdrop?: boolean; ariaLabelledBy?: string`                                                                                                          | Icon                       | NONE            | DefaultClosed, OpenWithTitle, SmallConfirmDialog, LargeFormDialog, FullscreenModal, ScrollableBody, CenteredContent                                              |
| 8   | **Dropdown**             | Trigger-activated floating menu with items, dividers, headers                                   | `id: string; align: 'left' \| 'right'; open?: boolean; triggerAriaLabel?: string`                                                                                                                                                                           | Icon                       | NONE            | ClosedDefault, OpenRightAligned, WithHeaderAndDivider, DangerItem, ManyItems, LeftAligned                                                                        |
| 9   | **ComboDropdown**        | Searchable single-select dropdown with type-ahead filtering                                     | `name: string; choices: Array<{ value: string; label: string }>; selected?: string; placeholder?: string; ariaLabel?: string; submitOnSelect?: boolean; mnemonicSearch?: boolean; inputId?: string`                                                         | --                         | NONE            | ClosedWithPlaceholder, ClosedWithSelection, OpenWithAllOptions, FilteredResults, NoMatches, SubmitOnSelect                                                       |
| 10  | **RecencyToggle**        | Pill-shaped two-option toggle for time range switching                                          | `options: [{ label: string; value: string }, { label: string; value: string }]; selected: string; onSelect: (value: string) => void`                                                                                                                        | --                         | NONE            | LatestSemesterActive, Last5YearsActive, HoverState, CustomLabels                                                                                                 |
| 11  | **SkeletonLoader**       | Animated placeholder shapes for loading state                                                   | `variant: 'text' \| 'title' \| 'avatar' \| 'card'; width?: string; height?: string; count?: number; class?: string`                                                                                                                                         | --                         | NONE            | SingleTextLine, MultipleTextLines, TitleSkeleton, AvatarSkeleton, CardSkeleton, CustomDimensions                                                                 |
| 12  | **AutocompleteDropdown** | Floating results list below search bar with grouped items and keyboard nav                      | `items: Array<{ type: 'course' \| 'instructor' \| 'club'; code?: string; title: string; href: string }>; groups: Array<{ label: string; hint?: string; items: Array }>; visible: boolean; emptyText: string; action: 'navigate' \| 'review' \| 'schedule'`  | --                         | NONE            | HiddenDefault, CoursesAndInstructors, CoursesOnly, ClubsMode, EmptyNoResults, SingleGroup                                                                        |
| 13  | **EmptyState**           | Centered placeholder message with optional icon, title, description, action                     | `title: string; description?: string; icon?: string; actionLabel?: string; actionHref?: string`                                                                                                                                                             | Icon, Button               | NONE            | TitleOnly, TitleAndDescription, WithIcon, WithActionButton, FullEmptyState                                                                                       |
| 14  | **SearchBar**            | Search input with icon, submit, autocomplete; compact and hero variants                         | `variant: 'default' \| 'hero'; placeholder: string; value: string; action: string; mode: 'courses' \| 'clubs'; autocompleteAction?: string; autocompleteTarget?: string; containerClasses?: string; inline?: boolean`                                       | Icon, AutocompleteDropdown | NONE            | HeaderDefault, HeaderWithValue, HeroLanding, HeroFocused, InlineVariant, MobileResponsive                                                                        |

### `lib/components/ratings/`

| #   | Name                       | Purpose                                                                     | Props (TS)                                                                                                                                                                                                                                                                      | composedOf | Personalization | Stories                                                                                                       |
| --- | -------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | **RatingStat**             | Single numeric stat display with label and color-coded value                | `value: number \| null; label: string; format: 'decimal1' \| 'decimal2'; colorScale: 'rating' \| 'difficulty' \| 'gpa'; size: 'sm' \| 'md'`                                                                                                                                     | --         | NONE            | RatingExcellent, RatingAverage, RatingPoor, DifficultyEasy, DifficultyHard, GpaHigh, GpaLow, EmptyPlaceholder |
| 2   | **RatingBar**              | Horizontal bar with label, filled progress track, and numeric value         | `label: string; value: number \| null; max: number; colorVariant: 'success' \| 'warning' \| 'danger'; compact?: boolean; showBar?: boolean`                                                                                                                                     | --         | NONE            | InstructorRatingHigh, DifficultyMedium, WorkloadCompact, EmptyValue, TotalHoursNoBar, FullWidth               |
| 3   | **StatsCard**              | Large prominent stat card with big number, label, and semantic coloring     | `value: number \| null; label: string; format: 'decimal1' \| 'decimal2'; colorScale: 'rating' \| 'difficulty' \| 'gpa'`                                                                                                                                                         | --         | NONE            | RatingExcellent, RatingAverage, DifficultyLow, DifficultyHigh, GpaHigh, GpaLow, EmptyState, SmallScreen       |
| 4   | **RatingStatTrio**         | Horizontal row of three RatingStats (Rating, Difficulty, GPA)               | `rating: number \| null; difficulty: number \| null; gpa: number \| null`                                                                                                                                                                                                       | RatingStat | NONE            | AllValuesExcellent, MixedValues, AllEmpty, PartiallyMissing, DifficultyHigh_RatingLow                         |
| 5   | **StatsCardTrio**          | Responsive 3-column grid of StatsCards for headline numbers                 | `rating: number \| null; difficulty: number \| null; gpa: number \| null`                                                                                                                                                                                                       | StatsCard  | NONE            | AllExcellent, MixedQuality, AllEmpty, PartiallyMissing, SmallScreenCompact                                    |
| 6   | **RatingsPanel**           | Panel grouping RatingBar rows into sections (core ratings, workload, total) | `instructor: number \| null; enjoyability: number \| null; difficulty: number \| null; recommendability: number \| null; amountReading: number \| null; amountWriting: number \| null; amountGroup: number \| null; amountHomework: number \| null; totalHours: number \| null` | RatingBar  | NONE            | FullDataAllRatings, OnlyCoreRatings, AllEmpty, HighDifficulty, MobileView                                     |
| 7   | **GradeDistributionChart** | Chart panel with pie/bar toggle, average GPA summary, student count         | `grades: { a_plus: number; a: number; a_minus: number; b_plus: number; b: number; b_minus: number; c_plus: number; c: number; c_minus: number; dfw: number }; averageGpa: number \| null; totalEnrolled: number \| null`                                                        | --         | NONE            | PieChartWithData, BarChartWithData, EmptyNoGrades, HighGpaDistribution, LowGpaDistribution, ToggleInteraction |

### `lib/components/catalog/`

| #   | Name                   | Purpose                                                                        | Props (TS)                                                                                                                                                                                                                                                                                                                    | composedOf             | Personalization | Stories                                                                               |
| --- | ---------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------- | ------------------------------------------------------------------------------------- |
| 1   | **CourseCard**         | Clickable card with mnemonic/number, title, semester, description, rating trio | `mnemonic: string; number: string; title: string; semesterLastTaught: string \| null; description: string \| null; averageRating: number \| null; averageDifficulty: number \| null; averageGpa: number \| null; href: string`                                                                                                | RatingStatTrio         | NONE            | Default, NoDescription, NoRatings, HighRatings, LowRatings, MobileStacked             |
| 2   | **InstructorCard**     | Clickable card with instructor name, semester, section times, rating trio      | `instructorId: number; courseId: number; fullName: string; semesterLastTaught: string; times: Record<string, string[]> \| null; rating: number \| null; difficulty: number \| null; gpa: number \| null; href: string`                                                                                                        | RatingStatTrio         | NONE            | Default, NoTimes, NoRatings, MultipleSections, MobileStacked                          |
| 3   | **DepartmentCard**     | Lightweight link card with department name and hover arrow icon                | `name: string; href: string`                                                                                                                                                                                                                                                                                                  | --                     | NONE            | Default, Hovered, FocusVisible, LongName                                              |
| 4   | **SectionCard**        | External SIS link card with section number, type, times, enrollment bars       | `number: string; type: string; units: number \| null; times: string \| null; enrollmentTaken: number; enrollmentLimit: number; waitlistTaken: number; waitlistLimit: number; semCode: string; href: string`                                                                                                                   | --                     | NONE            | Default, FullEnrollment, WithWaitlist, NoTimes, SingleUnit, Hovered                   |
| 5   | **SearchResultsTabs**  | Tabbed navigation for search page with count badges                            | `tabs: Array<{ id: string; label: string; count: number }>; activeTab: string; onTabChange?: (tabId: string) => void`                                                                                                                                                                                                         | --                     | NONE            | CoursesActive, InstructorsActive, DepartmentsActive, ClubsMode, ZeroResults, ManyTabs |
| 6   | **SchoolSection**      | Accordion for a school: header with toggle, expandable DepartmentCard grid     | `id: number; name: string; departmentCount: number; departments: Array<{ name: string; href: string }>; defaultOpen?: boolean`                                                                                                                                                                                                | DepartmentCard         | NONE            | Collapsed, Expanded, SingleDepartment, ManyDepartments, HoverHeader                   |
| 7   | **AdvancedSearchForm** | Multi-field filter form with visible and collapsible Advanced rows             | `action: string; semesterChoices: Array<[string, string]>; schoolChoices: Array<[string, string]>; subjectChoices: Array<[string, string]>; sortChoices: Array<[string, string]>; disciplineChoices: Array<[string, string]>; daysChoices: Array<[string, string]>; values: AdvancedSearchValues; hasAdvancedParams: boolean` | ComboDropdown          | NONE            | Empty, PartialFill, AdvancedOpen, FullyFilled, MobileStacked, Loading                 |
| 8   | **BrowseResultsList**  | Grouped course search results with department headings and pagination          | `grouped: Record<string, { deptId: number; subdeptName: string; courses: CourseCardProps[] }>; total: number; pageObj: PaginationState \| null; emptyTitle?: string; emptyDescription?: string`                                                                                                                               | CourseCard, Pagination | NONE            | WithResults, SingleDepartment, Empty, Paginated, Loading                              |

### `lib/components/reviews/`

| #   | Name                    | Purpose                                                                      | Props (TS)                                                                                                                                                                                                                                                                                                     | composedOf                                                  | Personalization | Stories                                                                                                       |
| --- | ----------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | **VoteButtons**         | Upvote/downvote button pair with vote count display                          | `reviewId: string; sumVotes: number; userVote?: -1 \| 0 \| 1; onVote?: (reviewId: string, action: 'upvote' \| 'downvote') => void`                                                                                                                                                                             | --                                                          | DONUT-HOLE      | Neutral, Upvoted, Downvoted, ZeroVotes, HighVoteCount, Disabled                                               |
| 2   | **ReviewRatingGroup**   | Labeled row of 5 radio buttons (1-5) for rating a dimension                  | `name: string; label: string; value?: number; onChange?: (name: string, value: number) => void`                                                                                                                                                                                                                | --                                                          | NONE            | DefaultValue3, SelectedValue1, SelectedValue5, Disabled, CustomLabel                                          |
| 3   | **ReviewWorkloadField** | Labeled numeric input for weekly hours with min/max/step                     | `name: string; label: string; value?: number; min?: number; max?: number; onChange?: (name: string, value: number) => void`                                                                                                                                                                                    | --                                                          | NONE            | Default, FilledValue5, AtMax, Disabled, ClubModeLabel                                                         |
| 4   | **ReviewLogisticsGrid** | Cascade selector grid with semester and instructor dropdowns                 | `mode: 'course' \| 'club'; semesters: Array<{ id: string; label: string }>; instructors?: Array<{ id: string; name: string }>; selectedSemester?: string; selectedInstructor?: string; disabled?: boolean; onSemesterChange?: (id: string) => void; onInstructorChange?: (id: string) => void; error?: string` | --                                                          | NONE            | Disabled, SemesterReady, InstructorLoading, InstructorReady, InstructorError, ClubModeComplete                |
| 5   | **ReviewCard**          | Full review display: header metadata, body text, category grid, footer votes | `review: ReviewData; subjectLink?: { href: string; label: string }; categoryLabels?: { instructor: string; difficulty: string }; isOwned?: boolean; userVote?: -1 \| 0 \| 1; onVote?: (id: string, action: 'upvote' \| 'downvote') => void; onDelete?: (id: string) => void`                                   | VoteButtons                                                 | DONUT-HOLE      | Default, NoText, WithSubjectLink, ClubMode, OwnedWithDeleteButton, VotedUp                                    |
| 6   | **ReviewForm**          | Multi-section form for writing a new review with progressive unlock          | `mode: 'course' \| 'club'; initialCourse?: CourseRef; initialClub?: ClubRef; initialSemester?: SemesterRef; initialInstructor?: InstructorRef; semestersUrl: string; instructorsUrl: string; duplicateCheckUrl: string; zeroHoursCheckUrl: string; submitUrl: string; onSubmit?: (data: FormData) => void`     | ReviewLogisticsGrid, ReviewRatingGroup, ReviewWorkloadField | NONE            | InitialLocked, CoursePreselected, FullyUnlocked, ClubMode, Submitting, DuplicateWarningModal, ValidationError |
| 7   | **MyReviewsListItem**   | Single review item on My Reviews page with subject link and delete           | `review: UserReviewData; subject: { href: string; label: string }; deleteUrl: string; csrfToken: string; returnUrl: string`                                                                                                                                                                                    | ReviewCard                                                  | DONUT-HOLE      | Default, NoText, WithGrade, ClubReview, ConfirmDelete                                                         |

### `lib/components/layout/`

| #   | Name          | Purpose                                                                   | Props (TS)                                                                                                                                                                | composedOf                                       | Personalization | Stories                                                                                                                     |
| --- | ------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 1   | **AppFooter** | Site-wide footer with brand, social links, nav columns, copyright         | `mode?: 'courses' \| 'clubs'`                                                                                                                                             | Icon                                             | NONE            | Default, DarkTheme, ClubsMode                                                                                               |
| 2   | **AppHeader** | Sticky site header with logo, nav, search, mode toggle, user menu         | `currentRoute?: string; showSearch?: boolean; mode?: 'courses' \| 'clubs'`                                                                                                | SearchBar, Dropdown, Button, Icon, RecencyToggle | DONUT-HOLE      | LoggedOut, LoggedIn, MobileOpen, SearchFocused, UserDropdownOpen, ClubMode                                                  |
| 3   | **AppLayout** | Full-page shell: header, flash messages, ad slot, content, footer, modals | `isAuthenticated?: boolean; user?: MeUser \| null; mode?: 'courses' \| 'clubs'; currentRoute?: string; showSearch?: boolean; showAd?: boolean; messages?: FlashMessage[]` | AppHeader, AppFooter, Alert, Modal               | DONUT-HOLE      | DefaultAuthenticated, UnauthenticatedWithMessage, WithLeaderboardAd, LandingPageNoAd, ModalOpenState, MultipleFlashMessages |

### `lib/components/landing/`

| #   | Name                     | Purpose                                                           | Props (TS)                                                                                                                                | composedOf                                   | Personalization | Stories                                                                                                   |
| --- | ------------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| 1   | **FeatureCard**          | Clickable card with icon, title, description; optional auth gate  | `href: string; icon: 'search' \| 'calendar' \| 'edit'; title: string; description: string; requiresAuth?: boolean; loginMessage?: string` | --                                           | NONE            | BrowseCard, ScheduleCardAuthenticated, ScheduleCardUnauthenticated, ReviewCard, HoverState                |
| 2   | **LandingReviewMarquee** | Infinite-scrolling horizontal marquee of review snippet cards     | `items: Array<{ href: string; text: string; source: string }>; speed?: 'slow' \| 'normal' \| 'fast'`                                      | --                                           | NONE            | Default, ManyItems, FewItems, PausedOnHover, Empty                                                        |
| 3   | **LandingPage**          | Full landing page: hero with search, feature grid, review marquee | `modeNoun: 'course' \| 'club'; isAuthenticated: boolean; spotlightReviews: Array<{ href: string; text: string; source: string }>`         | SearchBar, FeatureCard, LandingReviewMarquee | DONUT-HOLE      | AuthenticatedCoursesMode, UnauthenticatedCoursesMode, ClubsMode, NoSpotlightReviews, WithSpotlightReviews |

### `lib/components/about/`

| #   | Name           | Purpose                                                                   | Props (TS)                                                                                                                                                                                                      | composedOf            | Personalization | Stories                                                                                   |
| --- | -------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------------- | ----------------------------------------------------------------------------------------- |
| 1   | **AboutTabs**  | Tab bar with four icon-labeled buttons controlling about-page panels      | `activeTab: 'history' \| 'team' \| 'contributors' \| 'sponsors'; onTabChange: (tab: string) => void`                                                                                                            | --                    | NONE            | HistoryActive, TeamActive, ContributorsActive, SponsorsActive, MobileWrap                 |
| 2   | **MemberCard** | Card with avatar (image or initials), name, role, class year, GitHub link | `name: string; initials: string; imgSrc?: string; role?: string; classYear?: string; githubUsername?: string`                                                                                                   | --                    | NONE            | WithImage, InitialsFallback, WithGitHub, WithoutRole, CompactVariant, ImageLoadError      |
| 3   | **AboutPage**  | About page composition: hero, tabs, team/history/contributors/sponsors    | `executiveTeam: MemberInfo[]; engineeringTeam: MemberInfo[]; designTeam: MemberInfo[]; marketingTeam: MemberInfo[]; founders: MemberInfo[]; contributors: Array<{ group_name: string; members: MemberInfo[] }>` | AboutTabs, MemberCard | NONE            | TeamTabDefault, HistoryTab, ContributorsTab, SponsorsTab, EmptyContributors, MobileLayout |

### `lib/components/account/`

| #   | Name                   | Purpose                                                                 | Props (TS)                                                                                                                                                     | composedOf                             | Personalization | Stories                                                                           |
| --- | ---------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------- | --------------------------------------------------------------------------------- |
| 1   | **ReviewStatCard**     | Small stat card with label and numeric value for reviews summary        | `label: string; value: string \| number`                                                                                                                       | --                                     | NONE            | TotalReviews, UpvotesReceived, AverageRating, NoDataDash                          |
| 2   | **DeleteProfileModal** | Confirmation modal for irreversible profile deletion                    | `isOpen: boolean; onClose: () => void; onConfirm: () => void; isDeleting?: boolean`                                                                            | --                                     | NONE            | Closed, Open, ConfirmingDeletion, BackdropClickDismiss                            |
| 3   | **ProfileCard**        | Visual card with banner and profile edit form fields                    | `firstName: string; lastName: string; graduationYear: string; errors?: Record<string, string>; onSave: (data: ProfileData) => void; onDeleteClick: () => void` | --                                     | DONUT-HOLE      | Default, WithErrors, Submitting, HoverSaveButton, HoverDeleteButton               |
| 4   | **LegalPage**          | Shared layout for Privacy/Terms: card with title, date, prose content   | `title: string; subtitle: string; contentSlot: Snippet`                                                                                                        | --                                     | NONE            | PrivacyPolicy, TermsOfUse, DarkTheme                                              |
| 5   | **ProfilePage**        | Authenticated user profile page with editable form and delete action    | `user: UserProfile; formErrors?: Record<string, string>`                                                                                                       | ProfileCard, DeleteProfileModal        | DONUT-HOLE      | Default, WithValidationErrors, FormDirty, Saving, DeleteModalOpen                 |
| 6   | **MyReviewsPage**      | Authenticated page listing user's own reviews with stats and pagination | `totalReviewsWritten: number; totalReviewUpvotes: number; averageReviewRating: number \| null; reviews: PaginatedList<UserReview>; mode: 'courses' \| 'clubs'` | ReviewStatCard, ReviewCard, Pagination | DONUT-HOLE      | WithMultipleReviews, EmptyState, SingleReview, ManyPagesPaginated, DeletingReview |

---

## 2. Build Order / Dependency Tiers

### Tier P0 -- Leaf Primitives (no component dependencies)

All items within a tier are independent and parallelizable.

| Directory | Component            |
| --------- | -------------------- |
| ui        | Icon                 |
| ui        | Badge                |
| ui        | Breadcrumb           |
| ui        | Pagination           |
| ui        | ComboDropdown        |
| ui        | RecencyToggle        |
| ui        | SkeletonLoader       |
| ui        | AutocompleteDropdown |
| ratings   | RatingStat           |
| ratings   | RatingBar            |
| ratings   | StatsCard            |
| catalog   | DepartmentCard       |
| catalog   | SectionCard          |
| catalog   | SearchResultsTabs    |
| reviews   | VoteButtons          |
| reviews   | ReviewRatingGroup    |
| reviews   | ReviewWorkloadField  |
| reviews   | ReviewLogisticsGrid  |
| landing   | FeatureCard          |
| landing   | LandingReviewMarquee |
| about     | AboutTabs            |
| about     | MemberCard           |
| account   | ReviewStatCard       |
| account   | DeleteProfileModal   |
| account   | LegalPage            |

**Total P0: 24 components** (all parallelizable)

### Tier P1 -- Compose P0 primitives

| Directory | Component              | Depends On (P0)                                             |
| --------- | ---------------------- | ----------------------------------------------------------- |
| ui        | Button                 | Icon                                                        |
| ui        | Alert                  | Icon                                                        |
| ui        | Modal                  | Icon                                                        |
| ui        | Dropdown               | Icon                                                        |
| ui        | EmptyState             | Icon, Button                                                |
| ui        | SearchBar              | Icon, AutocompleteDropdown                                  |
| ratings   | RatingStatTrio         | RatingStat                                                  |
| ratings   | StatsCardTrio          | StatsCard                                                   |
| ratings   | RatingsPanel           | RatingBar                                                   |
| ratings   | GradeDistributionChart | -- (P1 due to Chart.js complexity)                          |
| catalog   | CourseCard             | RatingStatTrio                                              |
| catalog   | InstructorCard         | RatingStatTrio                                              |
| catalog   | SchoolSection          | DepartmentCard                                              |
| catalog   | AdvancedSearchForm     | ComboDropdown                                               |
| reviews   | ReviewCard             | VoteButtons                                                 |
| reviews   | ReviewForm             | ReviewLogisticsGrid, ReviewRatingGroup, ReviewWorkloadField |
| reviews   | MyReviewsListItem      | ReviewCard                                                  |
| layout    | AppFooter              | Icon                                                        |
| about     | AboutPage              | AboutTabs, MemberCard                                       |
| account   | ProfileCard            | -- (P1 due to form complexity)                              |
| account   | UserReviewCard         | VoteButtons (via ReviewCard pattern)                        |

**Total P1: 21 components** (all parallelizable within tier)

### Tier P2 -- Page-Level Compositions

| Directory | Component         | Depends On (P1)                                  |
| --------- | ----------------- | ------------------------------------------------ |
| layout    | AppHeader         | SearchBar, Dropdown, Button, Icon, RecencyToggle |
| layout    | AppLayout         | AppHeader, AppFooter, Alert, Modal               |
| catalog   | BrowseResultsList | CourseCard, Pagination                           |
| landing   | LandingPage       | SearchBar, FeatureCard, LandingReviewMarquee     |
| account   | ProfilePage       | ProfileCard, DeleteProfileModal                  |
| account   | MyReviewsPage     | ReviewStatCard, ReviewCard, Pagination           |

**Total P2: 6 components** (all parallelizable within tier)

---

## 3. Composition Graph (Adjacency List)

```
Icon -> []
Badge -> []
Breadcrumb -> []
Pagination -> []
ComboDropdown -> []
RecencyToggle -> []
SkeletonLoader -> []
AutocompleteDropdown -> []
RatingStat -> []
RatingBar -> []
StatsCard -> []
DepartmentCard -> []
SectionCard -> []
SearchResultsTabs -> []
VoteButtons -> []
ReviewRatingGroup -> []
ReviewWorkloadField -> []
ReviewLogisticsGrid -> []
FeatureCard -> []
LandingReviewMarquee -> []
AboutTabs -> []
MemberCard -> []
ReviewStatCard -> []
DeleteProfileModal -> []
LegalPage -> []
ProfileCard -> []

Button -> [Icon]
Alert -> [Icon]
Modal -> [Icon]
Dropdown -> [Icon]
EmptyState -> [Icon, Button]
SearchBar -> [Icon, AutocompleteDropdown]
RatingStatTrio -> [RatingStat]
StatsCardTrio -> [StatsCard]
RatingsPanel -> [RatingBar]
GradeDistributionChart -> []
CourseCard -> [RatingStatTrio]
InstructorCard -> [RatingStatTrio]
SchoolSection -> [DepartmentCard]
AdvancedSearchForm -> [ComboDropdown]
ReviewCard -> [VoteButtons]
ReviewForm -> [ReviewLogisticsGrid, ReviewRatingGroup, ReviewWorkloadField]
MyReviewsListItem -> [ReviewCard]
AppFooter -> [Icon]
AboutPage -> [AboutTabs, MemberCard]

AppHeader -> [SearchBar, Dropdown, Button, Icon, RecencyToggle]
AppLayout -> [AppHeader, AppFooter, Alert, Modal]
BrowseResultsList -> [CourseCard, Pagination]
LandingPage -> [SearchBar, FeatureCard, LandingReviewMarquee]
ProfilePage -> [ProfileCard, DeleteProfileModal]
MyReviewsPage -> [ReviewStatCard, ReviewCard, Pagination]
```

---

## 4. Cross-Cutting Conventions

### File Layout

Every component is co-located with its stories file:

```
src/lib/components/{directory}/
  ComponentName.svelte
  ComponentName.stories.svelte
```

No `index.ts` barrel files per directory. Import directly:

```ts
import Button from "$lib/components/ui/Button.svelte";
```

### Prop Typing Pattern

Each component uses Svelte 5 `$props()` rune with an inline type:

```svelte
<script lang="ts">
    import type { Snippet } from "svelte";

    let {
        variant = "primary",
        size = "md",
        disabled = false,
        children,
    }: {
        variant?:
            | "primary"
            | "secondary"
            | "ghost"
            | "accent"
            | "danger"
            | "link";
        size?: "sm" | "md" | "lg" | "xl";
        disabled?: boolean;
        children?: Snippet;
    } = $props();
</script>
```

For complex/shared prop shapes, define and export a TypeScript interface in:

```
src/lib/types/components.ts
```

### Design Token Consumption

Components use Tailwind v4 utility classes that reference the semantic custom properties defined in `src/app.css`:

- **Background**: `bg-[var(--bg)]`, `bg-[var(--bg-elevated)]`, `bg-[var(--bg-muted)]`
- **Text**: `text-[var(--fg)]`, `text-[var(--fg-muted)]`, `text-[var(--fg-subtle)]`
- **Border**: `border-[var(--border)]`
- **Focus ring**: `ring-[var(--ring)]`
- **Status colors**: `text-[var(--success)]`, `text-[var(--warning)]`, `text-[var(--danger)]`
- **Dark mode**: Use the `dark:` variant (auto-mapped to `[data-theme="dark"]`). Only override when semantic vars do not suffice.

Prefer Tailwind's built-in stone/blue/orange/green/yellow/red scales where the mapping is 1:1 with the design tokens doc. Use `bg-white dark:bg-stone-900` over raw hex only when referencing the exact --bg-elevated token.

**Color thresholds for ratings** (shared utility in `src/lib/utils/rating-colors.ts`):

```ts
export function getRatingColorClass(
    value: number | null,
    scale: "rating" | "difficulty" | "gpa",
): string {
    if (value === null) return "text-[var(--fg-subtle)]";
    // rating/gpa: >=4.0 success, >=3.0 warning, <3.0 danger
    // difficulty: <=2.5 success, <=3.5 warning, >3.5 danger
    // gpa: >=3.7 success, >=3.4 warning, <3.4 danger
}
```

### Donut-Hole Personalization Pattern

Components marked DONUT-HOLE accept an optional `me` prop (or specific auth fields) defaulting to the anonymous/unauthenticated state. The server renders the anonymous shell; a client-side island hydrates the personalized bits after fetching `GET /me`.

**Shared type** (in `src/lib/types/me.ts`):

```ts
export interface MePersonalization {
    isAuthenticated: boolean;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
        graduationYear?: string;
    } | null;
    /** Map of reviewId -> vote direction the user has cast */
    votes: Record<string, -1 | 1>;
    /** Set of reviewIds the user owns */
    ownedReviewIds: Set<string>;
}
```

**Implementation pattern:**

```svelte
<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";

    let {
        me = {
            isAuthenticated: false,
            user: null,
            votes: {},
            ownedReviewIds: new Set(),
        },
    }: {
        me?: MePersonalization;
    } = $props();

    // Derived personalization state
    let isOwned = $derived(me.ownedReviewIds.has(reviewId));
    let userVote = $derived(me.votes[reviewId] ?? 0);
</script>
```

DONUT-HOLE components:

- **VoteButtons**: `userVote` from `me.votes[reviewId]`
- **ReviewCard**: `isOwned` from `me.ownedReviewIds`, `userVote` from `me.votes`
- **MyReviewsListItem**: entire component only renders for authenticated user
- **AppHeader**: `isAuthenticated`, `user.firstName` for user menu vs sign-in button
- **AppLayout**: passes `me` down to Header and message context
- **LandingPage**: `isAuthenticated` gates feature card navigation
- **ProfilePage / ProfileCard**: entire page requires auth
- **MyReviewsPage**: entire page requires auth

### Storybook Convention

Stories use `@storybook/addon-svelte-csf` with `defineMeta`:

```svelte
<!-- Button.stories.svelte -->
<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Button from "./Button.svelte";

    const { Story } = defineMeta({
        title: "ui/Button",
        component: Button,
        tags: ["autodocs"],
    });
</script>

<Story name="PrimaryDefault" args={{ variant: "primary", size: "md" }}>
    {#snippet children(args)}
        <Button {...args}>Click me</Button>
    {/snippet}
</Story>

<Story name="PrimaryLoading" args={{ variant: "primary", loading: true }}>
    {#snippet children(args)}
        <Button {...args}>Loading...</Button>
    {/snippet}
</Story>
```

Title pattern: `{directory}/{ComponentName}` (e.g., `ratings/RatingStat`, `catalog/CourseCard`).

### Accessibility Requirements

1. **Focus management**: All interactive elements must have visible `focus-visible` ring (`ring-2 ring-[var(--ring)] ring-offset-2`).
2. **ARIA labels**: Buttons with only icons require `aria-label`. Dropdowns use `aria-expanded`, `aria-haspopup`. Modals use `aria-modal`, `aria-labelledby`, and focus trap.
3. **Keyboard navigation**: Dropdowns/ComboDropdown support ArrowUp/ArrowDown/Enter/Escape. Pagination supports Tab focus. Modal traps focus.
4. **Semantic HTML**: Use `<nav>` for breadcrumbs/pagination, `<article>` for review cards, `<button>` for actions, `<a>` for navigation, `<dialog>` or `role="dialog"` for modals.
5. **Color is not sole indicator**: Rating colors are supplemented by numeric values; badge variants have distinct text content.
6. **Reduced motion**: Marquee and transitions respect `prefers-reduced-motion: reduce` via Tailwind's `motion-reduce:` variant.
7. **Screen reader text**: Use `sr-only` class for visually hidden labels (e.g., vote count context, breadcrumb separator semantics).

---

## 5. Deferred (Out-of-Scope) Components

These are explicitly excluded from Phase C core build. They will be built in a future phase:

| Category          | Components / Features                                                                                  | Reason                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| **Clubs**         | ClubCard, ClubCategoryGrid, ClubPage, ClubSearchResults, ClubReviewForm                                | Club-specific feature set; separate product vertical                                   |
| **Schedule**      | ScheduleBuilder, ScheduleGrid, ScheduleFlowModal, ScheduleSidebar, ScheduleShareCard, ScheduleListItem | Complex interactive schedule builder; distinct feature domain                          |
| **Q&A / Forum**   | QuestionCard, AnswerCard, QuestionForm, AnswerForm, QAVoting                                           | Entirely separate product feature (forum/Q&A)                                          |
| **Blog**          | BlogPostCard, BlogPostPage, BlogAuthorCard                                                             | Content management feature; low priority                                               |
| **Admin**         | AdminDashboard, AdminUserTable, AdminReviewModeration                                                  | Internal tooling; not public-facing                                                    |
| **Ads**           | LeaderboardAd, SidebarAd, AdBlockGateModal                                                             | Ad integration; deferred until monetization phase                                      |
| **Auth Modals**   | LoginModal, SignUpModal, ForgotPasswordModal                                                           | Will be built as part of auth flow integration (uses OAuth redirect, not custom forms) |
| **Notifications** | NotificationBell, NotificationDropdown, NotificationItem                                               | Future real-time feature                                                               |

---

## Summary Statistics

- **Total core components**: 51
- **P0 (leaf primitives)**: 24
- **P1 (compositions)**: 21
- **P2 (page-level)**: 6
- **DONUT-HOLE components**: 11
- **Directories**: 8 (ui, ratings, catalog, reviews, layout, landing, about, account)
