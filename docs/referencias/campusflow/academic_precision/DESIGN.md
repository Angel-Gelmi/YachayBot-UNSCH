---
name: Academic Precision
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#43474d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#74777e'
  outline-variant: '#c3c6ce'
  surface-tint: '#49607c'
  primary: '#001428'
  on-primary: '#ffffff'
  primary-container: '#0f2942'
  on-primary-container: '#7991af'
  inverse-primary: '#b0c9e8'
  secondary: '#006398'
  on-secondary: '#ffffff'
  secondary-container: '#5bb8fe'
  on-secondary-container: '#00476e'
  tertiary: '#220e00'
  on-tertiary: '#ffffff'
  tertiary-container: '#401f00'
  on-tertiary-container: '#d77503'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d1e4ff'
  primary-fixed-dim: '#b0c9e8'
  on-primary-fixed: '#011d35'
  on-primary-fixed-variant: '#314863'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#93ccff'
  on-secondary-fixed: '#001d31'
  on-secondary-fixed-variant: '#004b73'
  tertiary-fixed: '#ffdcc3'
  tertiary-fixed-dim: '#ffb77d'
  on-tertiary-fixed: '#2f1500'
  on-tertiary-fixed-variant: '#6e3900'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  caption:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  margin: 2rem
  margin-sm: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system serves systems engineering students who navigate high cognitive loads, complex project deliverables, and rigorous academic schedules. The design aesthetic is **Modern Institutional Precision**—a balance of collegiate authority, technical clarity, and contemporary SaaS usability.

### Personality & Tone
- **Analytical & Orderly:** Interfaces prioritize structure, scannability, and deterministic hierarchy over ornamentation.
- **Trustworthy & Academic:** Deep blue tones evoke institutional credibility without feeling bureaucratic or archaic.
- **Supportive & Low-Stress:** Layouts prevent information anxiety through ample negative space, unambiguous feedback, and zero reliance on color alone for critical status indication.

### Visual Principles
1. **Clarity Over Novelty:** Every border, badge, and spacer directly serves visual parsing of deadlines, dependencies, and course progress.
2. **Cognitive Ergonomics:** Dense academic data (schedules, deliverables, Git repository milestones) is broken into modular units with explicit visual weighting.
3. **Inclusive by Default:** Strict WCAG 2.1 AA compliance across all components, ensuring state changes, badges, and alerts are perceivable by all users regardless of environment or visual ability.

## Colors

The palette establishes an authoritative base balanced with dynamic digital accents and functional alert tones. All text-background pairings exceed WCAG 2.1 AA contrast ratios (minimum 4.5:1 for normal text, 3:1 for large text and interactive boundaries).

### Palette Architecture
- **Primary (`#0F2942` Deep Academic Blue):** Anchor for navigation bars, primary headings, high-importance callouts, and solid action buttons. Replaced by `#1E3A8A` for focused interactive states.
- **Secondary (`#0284C7` Cyan Blue):** Technical focal color used for interactive hyperlinks, active navigation tabs, task indicators, and secondary actions. Paired with soft background tints (`#E0F2FE`) for badge fills.
- **Tertiary / Warning (`#D97706` Amber):** Reserved exclusively for deadlines, pending submissions, and critical alerts. Ensures high-visibility without inducing panic. Text paired on white maintains a 4.6:1 contrast ratio.
- **Neutral & Surface Structure:**
  - Base Canvas: `#F8FAFC` (Slate 50)
  - Surface/Card Background: `#FFFFFF`
  - Subtle Dividing Lines / Borders: `#E2E8F0` (Slate 200)
  - Secondary Text / Meta labels: `#64748B` (Slate 500, passes 4.6:1 on white)
  - Primary Body Text: `#0F172A` (Slate 900, 15.6:1 contrast ratio)

## Typography

The typographic hierarchy pairs **Plus Jakarta Sans** for headings with **Inter** for core functional body text and UI metadata.

### Application Guidelines
- **Headlines:** Set in Plus Jakarta Sans to introduce structured, humanist personality into course headers, semester summaries, and dashboard panels. Letter spacing remains neutral (`-0.01em` on headings above 24px) to retain technical polish.
- **Body & Data Displays:** Set in Inter for maximum optical clarity in code snippets, formulas, assignment descriptions, and calendar matrices.
- **Labels & Microcopy:** Used for badges, tabular data, and filter controls. Labels below 14px enforce medium-to-semibold weights (`500` or `600`) to safeguard legibility under different screen resolutions.

## Layout & Spacing

A strict 8pt grid governs spatial relations, ensuring alignment between data tables, course widgets, and scheduling sidebars.

### Layout Rhythm & Breakpoints
- **Desktop (>= 1280px):** 12-column responsive grid with a max container width of 1440px. Fixed left rail navigation (260px) paired with fluid multi-column dashboards. Gutters set to `1.5rem` (`gutter`), outer margin set to `2rem` (`margin`).
- **Tablet (768px - 1279px):** 8-column layout. Left rail collapses into an expandable rail or bottom drawer. Gutters remain `1.5rem`.
- **Mobile (< 768px):** 4-column layout. Gutters compress to `1rem` (`gutter-sm`) and side margins to `1rem` (`margin-sm`). Secondary utility columns stack beneath the core course feed.

### Spacing Tokens
- `space-xs` (4px): Micro-spacing between paired inline items (badge icon to badge label).
- `space-sm` (8px): Form input padding, adjacent metadata tags, task row vertical padding.
- `space-md` (16px): Standard gap between form fields, internal card padding, layout gaps in dense feeds.
- `space-lg` (24px): Card container padding for complex units, gap between dashboard widgets.
- `space-xl` (40px): Section breaks between distinct academic terms or dashboard views.

## Elevation & Depth

This system avoids heavy drop shadows, opting for **low-contrast architectural outlines and subtle ambient layering** suited for technical clarity.

### Depth Mechanics
- **Base Layer (Elevation 0):** Background canvas (`#F8FAFC`).
- **Surface Layer (Elevation 1):** Course cards, calendar grids, and content panels sit on `#FFFFFF` with a 1px border of `#E2E8F0` and an imperceptible ambient diffusion: `0 1px 3px rgba(15, 41, 66, 0.04)`.
- **Interactive Hover Layer (Elevation 2):** On hover or focus-within, surfaces raise slightly using a border shift to `#CBD5E1` and ambient shadow: `0 4px 12px -2px rgba(15, 41, 66, 0.08)`.
- **Overlay Layer (Elevation 3):** Modals, flyout assignment detail sheets, and filter dropdowns use an isolated shadow: `0 12px 28px -4px rgba(15, 41, 66, 0.16)` with a crisp 1px neutral border.

## Shapes

A soft curvature (`0.25rem` base, `0.5rem` on cards) gives interfaces a controlled, engineering-grade appearance—modern and accessible without feeling toy-like.

- **Base Controls (0.25rem / 4px):** Form fields, action buttons, tooltips, inline code blocks.
- **Card Containers (0.5rem / 8px):** Course modules, assignment cards, schedule blocks.
- **Pill Exceptions (Fully rounded / 9999px):** Status badges and tags only, visually differentiating metadata from interactive actionable surfaces.

## Components

### Buttons
- **Primary:** Background `#0F2942`, text `#FFFFFF`, border none. Focus: outline 2px solid `#0284C7` with a 2px offset.
- **Secondary:** Background `#FFFFFF`, text `#0F2942`, border 1px solid `#CBD5E1`. Hover: background `#F8FAFC`.
- **Destructive:** Background `#FFFFFF`, text `#DC2626`, border 1px solid `#FECACA`. Hover: background `#FEF2F2`.
- Minimum tap target of 44px x 44px on touch interfaces; 36px height permitted on dense desktop tables.

### Accessible Status Badges
Badges communicate priority and deadline statuses using both high-contrast text and a mandated SVG icon (never color alone).
- **High Priority / Urgency:** Amber-700 text (`#B45309`), Amber-50 fill (`#FFFBEB`), Amber-200 border (`#FDE68A`). Accompanied by an alert exclamation icon.
- **In Progress / Active:** Sky-700 text (`#0369A1`), Sky-50 fill (`#F0F9FF`), Sky-200 border (`#BAE6FD`). Accompanied by a spinning refresh or pulse dot icon.
- **Completed / Verified:** Emerald-700 text (`#047857`), Emerald-50 fill (`#ECFDF5`), Emerald-200 border (`#A7F3D0`). Accompanied by a checkmark icon.

### Form Inputs & Selects
- Height: 40px with a 1px border of `#CBD5E1`.
- Text: `#0F172A`, placeholder `#94A3B8`.
- Focus State: Border switches to `#0284C7` accompanied by a 3px ring of `rgba(2, 132, 199, 0.15)`. Error states replace blue with Crimson (`#DC2626`) and include an assistive error string beneath the label.

### Academic Course & Assignment Cards
- Composed of header (Course code e.g., "SIS-402", Course Name, 3-dot action menu), body (milestone progress, next deadline), and footer (assigned team members, repository sync status).
- Subdued hairline divider (`1px solid #F1F5F9`) segregates body content from footer metadata.

### Empty, Error, and Loading States
- **Empty State:** Neutral container with a dashed border (`1.5px dashed #CBD5E1`), a monoline technical illustration, a clear `headline-sm` headline ("No Deliverables Found"), and a primary action button to seed content.
- **Error State:** Contained banner or card with a thick 4px left border in `#DC2626`, explicit recovery steps, and an actionable "Retry Connection" button.
- **Loading State:** Skeleton wireframes mimicking the target layout (cards, tables) rendered using `#E2E8F0` with a linear shimmer gradient, avoiding indeterminate spinners for primary content loads.