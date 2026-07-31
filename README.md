# NITRIS Portal Clone

A static front-end recreation of the NIT Rourkela **NITRIS** student portal UI, built with plain HTML/CSS/JS. No backend, no build step — just open `index.html` or host on GitHub Pages.

## What's included

| File | Purpose |
|---|---|
| `index.html` | Page shell: header, mega-menu, sidebar, content area |
| `styles.css` | All visual styling (colors, layout, tables, cards) |
| `app.js` | UI logic — menu toggling, sidebar navigation, view rendering |
| `data.js` | All content: student profile, grade card, job listings, menu structure |
| `assets/aman-photo.jpg` | Student profile photo |

## Live features

- **Academic mega-menu** — click "Academic" in the header to see all portal modules.
- **Student Information** module with the Personal Details sidebar (all sub-items are stubbed).
- **Examination → Mid Semester Mark** — shows Academic Year `2025-26`, Session `Autumn`, roll no `719MM1041`, "No Records Found".
- **Examination → View Grade Card** — consent checkbox unlocks "View Result", which renders the full 8-semester transcript (with 9th/10th marked "Not Applicable") sourced from the official grade card.
- **Career Development Centre → Apply Job** — job listings table.
- **Career Development Centre → Placement Consent** — consent table (roll no `719MM1041`, year `2025-26`).
- **Profile dropdown (top right)** — click the avatar to see the account menu, then **My Profile** shows the student's photo, name, roll number, branch, and degree (**Dual Degree**).
- **Everything else** (any sidebar item or menu entry not listed above) shows a **"Server is down. Please try again later."** placeholder screen, matching how an unfinished module would behave.
- A cosmetic live clock/countdown timer in the header, mirroring the reference screenshots.

## Editing content

All editable data lives in **`data.js`**:

- `STUDENT` — name, roll number, branch, degree, photo path.
- `MID_SEM` — academic year/session shown on the Mid Semester Marks page.
- `GRADE_CARD` — full semester-by-semester transcript.
- `JOBS` — rows in the Apply Job table.
- `PLACEMENT_CONSENT` — rows in the Placement Consent table.
- `MEGA_MENU` — items in the Academic dropdown.
- `SIDEBARS` — sidebar sections/items per module, and which `view` each item renders (unmapped views automatically fall back to the "server down" screen).

## Deploying to GitHub Pages

1. Create a new GitHub repository and push these files to it (keep them at the repo root, or in `/docs`).
2. In the repo, go to **Settings → Pages**.
3. Under **Source**, choose the branch (e.g. `main`) and folder (`/root` or `/docs`).
4. Save — your site will be live at `https://<username>.github.io/<repo-name>/` within a minute or two.

No build tools, dependencies, or servers required.

## Disclaimer

This is an unofficial, static UI recreation for demonstration purposes and is not affiliated with or endorsed by NIT Rourkela or the Centre for Automation Technology.
