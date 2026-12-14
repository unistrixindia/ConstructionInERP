# UNISTRIX Construction Management (Demo)

A clickable demo of a construction management ERP for builders and civil engineers. It covers sites, workers, attendance, wages, expenses, budgets and approvals, with separate views for the engineer, the site supervisor and the house owner.

This is a front-end demo. There is no backend or login: all data is sample data, and any changes you make are saved in your browser (`localStorage`).

## Features

**Engineer (owner of the business)**
- **Dashboard** – active sites, total spend vs. budget, workers on site today, pending approvals, recent activity
- **Sites** – add new sites with budget and milestones, view site details, archived projects
- **Workers** – add workers one by one or import them from a CSV file
- **Attendance** – mark present / half day / absent per site, print a site attendance QR code
- **Wages** – weekly wages, mark paid, pay all pending, download the wage sheet
- **Expenses & Purchases** – record bills with attachments, approve or reject supervisor purchases
- **Budgets** – budget vs. spend by category for each site
- **Approvals & Audit** – approval queue and a full audit trail of every action

**Supervisor**
- Sees only their assigned sites
- Today's checklist, daily diary, attendance, workers and wages
- Purchases they record go to the engineer for approval

**House Owner**
- Construction progress and milestones for their home
- Site photos and updates, and a way to ask the engineer a question
- Payments and expenses
- Reports, drawings and the agreement to download

**Across the app**
- Switch roles with the **View as** dropdown in the top bar
- Global search for sites, workers and bills
- Notifications bell with recent activity
- CSV exports (reports, budgets, expenses, wage sheet, audit trail) that open in Excel
- **?** Help guide for each role, with a **Reset demo data** button

## Getting started

Requirements: [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone https://github.com/unistrixindia/ConstructionInERP.git
cd ConstructionInERP
npm install
npm run dev
```

Then open http://localhost:5180 in your browser.

### Other commands

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the development server on port 5180     |
| `npm run build`   | Build the production site into `dist/`        |
| `npm run preview` | Serve the production build locally            |

## Resetting the demo data

Changes are kept in the browser. To go back to the original sample data, click **?** in the top bar and choose **Reset demo data**.

## Tech stack

- [React 18](https://react.dev/)
- [Vite 5](https://vitejs.dev/)
- [Lucide](https://lucide.dev/) icons
- Plain CSS (no UI framework)

## Project structure

```
src/
├── main.jsx          # App entry point
├── App.jsx           # Layout, sidebar navigation, role switcher, search, notifications
├── store.jsx         # App state and actions, saved to localStorage
├── data.js           # Sample sites, workers, expenses and users
├── components.jsx    # Shared UI pieces (modal, drawer, stat cards, pills, progress bars)
├── modals.jsx        # Forms and dialogs (add site, add worker, record expense, …)
├── styles.css        # All styles
└── pages/
    ├── Dashboard.jsx
    ├── Sites.jsx
    ├── Workers.jsx
    ├── Attendance.jsx
    ├── Wages.jsx
    ├── Expenses.jsx
    ├── Budgets.jsx
    ├── Approvals.jsx
    ├── SupervisorHome.jsx
    └── OwnerPortal.jsx   # House owner pages
```

## Not included yet

- Architect role (shown as "coming soon")
- Backend, user accounts and real login
