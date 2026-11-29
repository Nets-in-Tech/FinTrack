# FinTrack

**FinTrack** is a cloud-backed personal finance and budget management web application tailored for Ethiopian Birr (`ETB`) and local payment ecosystem. Built with React 19, TypeScript, Tailwind CSS v4, TanStack Query, and Supabase, it helps users log transactions, monitor category budgets, fund savings goals, attach receipts, and import or export CSV statements.

**Video Demo:** [View Live Demo](https://youtu.be/a8Zv0YJgufk?si=Rz5wX6877BEO-0Yy)

---

## Features

- **ETB Ledger & Local Payment Methods:** Log `income`, `expense`, and `transfer` entries tagged by category and Ethiopian payment method (`telebirr`, `CBE`, `Cash`, `Chapa`, `Awash Bank`, `Dashen Bank`, `Bank of Abyssinia`, `Other`).
- **Dashboard & Analytics:** View total net balance, current-month net flow, savings rate, monthly inflow/outflow summary cards, savings goal progress previews, and a Recharts expense-breakdown donut chart.
- **Category Budgets & Alerts:** Configure monthly, weekly, or yearly category limits with customizable alert thresholds (default `80%`) and surface caution/overspend warnings on the dashboard and header notifications.
- **Savings Goals & Ledger Sync:** Create savings targets with deadlines and deposit funds from a chosen payment method; deposits log both a `savings_transfers` entry and a matching `transfer` transaction in the ledger.
- **Receipt Attachments:** Upload, preview, replace, and delete receipt images or PDFs stored in the Supabase Storage `receipts` bucket (with Data URL fallback).
- **CSV Import & Export:** Bulk-import transactions from CSV files with header mapping, preview, and a downloadable sample template, or export filtered ledger views to CSV.
- **Authentication & Data Isolation:** Email/password sign-up, sign-in, password reset, and profile/notification settings backed by Supabase Auth and PostgreSQL Row-Level Security (RLS).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router v7
- **Styling & UI:** Tailwind CSS v4, Lucide React, Canvas Confetti
- **Data & Charts:** TanStack Query v5, Recharts, date-fns
- **Backend & Auth:** Supabase (Auth, PostgreSQL with RLS, Storage)

---

## Project Structure

```text
FinTrack/
├── supabase_schema.sql          # Tables, indexes, triggers, RLS policies, and receipts bucket
├── README.md
└── Fin/
    ├── .env.example             # Required Vite Supabase environment variables
    ├── package.json             # Scripts and dependencies
    └── src/
        ├── components/          # Feature UI (dashboard, transactions, budgets, savings, settings, layout, ui)
        ├── context/             # AuthContext (Supabase Auth) & UIContext (modals, filters, toasts)
        ├── hooks/               # TanStack Query hooks & memoized financial analytics
        ├── lib/                 # Supabase client, QueryClient config, query keys, ETB/category helpers
        ├── pages/               # Route views (Auth, Dashboard, Transactions, Budgets, Savings, Settings)
        ├── services/            # Supabase database & storage operations
        └── types/               # Shared TypeScript interfaces
```

---

## Architecture & Engineering Decisions

1. **Dual-Tier State Management (TanStack Query + React Context)**
   - **Server state** (`transactions`, `budgets`, `savings_goals`, `savings_transfers`, `profiles`, `notification_preferences`) is managed with TanStack Query (`@tanstack/react-query`) using centralized keys in [`queryKeys.ts`](Fin/src/lib/queryKeys.ts) and cache invalidation on mutations, avoiding monolithic Context re-renders and async reducer boilerplate.
   - **Client UI state** (Quick-Add modal visibility, search/filter selections, and toast queue) is kept in [`UIContext.tsx`](Fin/src/context/UIContext.tsx) via `useReducer`, while [`AuthContext.tsx`](Fin/src/context/AuthContext.tsx) manages Supabase session state and calls `queryClient.clear()` on sign-out to prevent cross-session cache leakage.

2. **Route & Layout Separation (`App.tsx` vs. `layout.tsx`)**
   - [`App.tsx`](Fin/src/App.tsx) stays focused on global providers (`ErrorBoundary`, `QueryClientProvider`, `AuthProvider`, `UIProvider`) and route declarations.
   - Protected `/dashboard/*` routes share [`layout.tsx`](Fin/src/components/layout/layout.tsx), which wraps [`ProtectedRoute.tsx`](Fin/src/components/layout/ProtectedRoute.tsx), `Sidebar`, `Header`, `<Outlet />`, `QuickAddModal` / `AddModal`, and `ToastContainer`, keeping public auth routes (`/auth`, `/login`, `/signup`) free of dashboard chrome.

3. **Isolated Data Service Layer (`financeService.ts`)**
   - All Supabase table queries, mutations, and Storage calls live in [`financeService.ts`](Fin/src/services/financeService.ts) (with client setup and receipt upload helpers in [`supabase.ts`](Fin/src/lib/supabase.ts)) instead of direct component queries.
   - This centralizes auth checks, error propagation, and type normalization (such as casting PostgreSQL `NUMERIC` strings to JavaScript `number` values).

4. **Coordinated Savings Transfer Ledger Sync**
   - `transferToSavingsGoal` in [`financeService.ts`](Fin/src/services/financeService.ts) inserts a `savings_transfers` record, updates `savings_goals.current_amount` (and `is_completed`), and records a matching `transfer` transaction in `transactions`.
   - Because [`useFinancialAnalytics.ts`](Fin/src/hooks/useFinancialAnalytics.ts) deducts both `expense` and `transfer` entries from net balance, moving funds into savings automatically updates liquid balance without manual double-entry.

---

## Getting Started

### Prerequisites

- Node.js `v18+` and `npm` (or `pnpm`)
- A [Supabase](https://supabase.com) project for authentication, PostgreSQL database, and Storage

### Setup

1. Navigate to the application directory and install dependencies:
   ```bash
   cd Fin
   npm install
   ```

2. Create a `.env` file in `Fin/` based on [`Fin/.env.example`](Fin/.env.example):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

3. Initialize the database:
   - Open your Supabase **SQL Editor**, paste the contents of [`supabase_schema.sql`](supabase_schema.sql), and run it.

4. Start the development server:
   ```bash
   npm run dev
   ```
   Then open `http://localhost:5173`.

### Available Scripts (run inside `Fin/`)

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run lint` | Run Oxlint checks |
| `npm run preview` | Preview the production build locally |
