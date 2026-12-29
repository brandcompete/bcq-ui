# Idea: an HR / back-office app built with bcq-ui

Status: **ideas** (notes from 2026-12-17), nothing built. Features of an HR / back-office app, each with the bcq-ui
components it would mostly use; a reference demo or showcase app for the library.

## Shell and navigation
- App layout: bc-layout with a collapsible sidebar (swipe on phones), a header holding a global search, and bc-breadcrumbs.
- ⌘K search: bc-command-palette for jumping to "Employee: Anna Berg", "New leave request" or "Payroll March". v-shortcut adds shortcuts like ⌘S to save.
- Onboarding tour: bc-tour walks new HR staff through the app the first time they log in.

## People
- Employee directory: a bc-data-table with filters (department, location, status), sticky name column, column toggles and selection for bulk actions.
- Employee profile: bc-tabs for personal data, contract, documents and time off. The header shows bc-avatar, bc-badge statuses and bc-chip skills.
- Org chart: bc-treeview (lazily loaded teams), with bc-tree-select to pick a manager or department.
- Onboarding / offboarding checklists: bc-stepper steps, bc-checkbox-group tasks and bc-progressbar per new hire.

## Time and absence
- Leave requests: a bc-async-form with bc-date-picker in range mode, bc-dropdown for leave type and bc-editor for a note, all with validation.
- Absence calendar: bc-calendar with several months side by side, and public holidays as disabled dates.
- Time tracking: bc-date-time-picker / bc-time-picker for shifts, and bc-number-field for overtime hours.
- Approvals inbox: a bc-list of pending requests with bc-split-btn (Approve / Approve with note / Reject) and a bc-snackbar with undo.

## Recruiting
- Job openings: bc-cards with bc-chip-input for required skills, and bc-rating for scoring candidates.
- Candidate pipeline: a bc-carousel or columns per stage, a bc-timeline of interview history, and bc-upload for CVs.
- Interview scheduling: a bc-popover with bc-date-time-picker, and v-click-outside for quick inline editing.

## Payroll and contracts
- Salary bands: bc-range-slider per role, and bc-number-field with currency formatting.
- Payslips: a bc-data-table with expandable rows (the salary breakdown) and bc-copy-btn for IBANs.
- Contract wizard: bc-stepper with validation per step, ending in a summary bc-dialog-box.

## Dashboards
- KPI strip: bc-kpi for headcount, turnover and open positions, with bc-sparklines trends.
- Meters: bc-meter-group for leave budgets used, and bc-circular-progress for onboarding completion.
- Activity feed: bc-timeline of recent hires, promotions and anniversaries.

## Communication and self-service
- HR helpdesk chat: bc-chat-message / bc-chat-typing for employee questions, which could also be backed by an AI assistant.
- Announcements: bc-banner for company-wide notices, and bc-notification for "Your leave was approved".
- Employee self-service app: on phones, bc-bottom-navigation, bc-pull-to-refresh, bc-bottom-sheet for quick actions and bc-fab for "New request".

## Admin and settings
- Roles and permissions: a bc-treeview with checkboxes for permission groups, and a bc-switcher per feature.
- Branding: bc-color-picker and the CSS variables editor for the company theme, plus a light/dark toggle.
- Audit log: a paginated bc-data-table with date range filters, and bc-loading-overlay with contained while it loads.
- Login: bc-auth-form (providers, username and password, sign up, password reset).
- Login security: bc-otp-input for two-factor codes, and bc-text-field with the strength meter and Caps Lock warning.

## Suggested first version

A cut-down reference demo would have the directory, profile, leave requests with approvals, and the dashboard. Those cover tables, forms, validation, overlays and charts.
