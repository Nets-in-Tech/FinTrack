# FinTrack — Modern Ethiopian Personal Finance & Wealth Management Platform
#### Video Demo:  <URL HERE>
#### Description:

**FinTrack** is a full-stack, cloud-synchronized personal finance and wealth management web application engineered specifically to address the daily financial realities and digital payment ecosystems of modern Ethiopian users. Built with React 19, TypeScript, Tailwind CSS v4, TanStack Query, and Supabase (PostgreSQL), FinTrack empowers individuals, freelancers, and small business owners to track income, control day-to-day expenditures, set monthly category budgets with intelligent overspend alerts, accumulate savings towards tangible life goals, scan and store receipt attachments, and visualize holistic cash-flow dynamics through real-time interactive charts.

Traditional financial tracking tools are often tailored exclusively to Western banking structures (such as Plaid or standard USD credit cards), completely neglecting dominant regional payment platforms like **telebirr**, **Commercial Bank of Ethiopia (CBE Birr & Mobile Banking)**, **Chapa**, **Awash Bank**, **Dashen Bank (Amole)**, and **Bank of Abyssinia**. FinTrack bridges this gap by embedding first-class support for Ethiopian financial primitives, currency formatting in Ethiopian Birr (`ETB`), localized payment method tagging, receipt attachment management, and CSV batch import/export capabilities—all wrapped inside a responsive, glassmorphic dark-mode interface.

---

### Key Features and System Capabilities

1. **Multi-Source Ethiopian Financial Ledger**:
   Log and classify every financial transaction across `income`, `expense`, and `transfer` types. Every transaction records amount in ETB, date, category (e.g., *Housing & Rent*, *Food & Dining*, *Transportation*, *Utilities & Internet*, *Salary & Employment*, *Freelance Projects*), payment method (*telebirr*, *CBE*, *Cash*, *Chapa*, *Awash Bank*, *Dashen Bank*, *Bank of Abyssinia*), detailed notes, and optional receipt file attachments.

2. **Real-Time Financial Dashboard & Visual Analytics**:
   Interactive dashboard featuring key performance indicators: total net balance, monthly cash inflow, monthly expense outflow, and active savings reserves. Integrated **Recharts** donut visualizations deliver category-by-category expense breakdowns, while cash-flow comparative bars show income versus expenditure trends.

3. **Intelligent Budgeting & Proactive Overspend Guard**:
   Define strict spending limits per expense category on a monthly, weekly, or yearly basis with customizable alert thresholds (e.g., warning at 80% capacity). The system dynamically computes current month expenditures against defined thresholds and surfaces real-time warning banners before overspending occurs.

4. **Goal-Oriented Savings Tracker with Automated Ledger Sync**:
   Create dedicated savings goals (e.g., *Emergency Fund*, *Vehicle Down Payment*, *Tech Gear*, *Real Estate*) with target amounts and target deadlines. When depositing funds into a goal, FinTrack automatically logs a corresponding `transfer` record into the main transaction ledger to keep your net liquid balance accurate, and celebrates goal milestones with interactive confetti animations.

5. **Receipt Scanning, Upload & Fullscreen Inspection**:
   Direct image attachment for payment slips and telebirr/CBE confirmation screenshots. Uploads are processed through an asynchronous service layer and stored in Supabase Storage with dedicated Row-Level Security (RLS) policies.

6. **Batch CSV Data Import & Export**:
   Import bank statements and mobile money transaction history in bulk via CSV. The built-in parser automatically maps fields, validates data types, handles errors gracefully, and performs bulk database insertions.

---

### Comprehensive File-by-File Breakdown

The project follows a clean, layered architectural pattern where presentation, client state, server state, services, and database schemas are distinctly decoupled.

#### Root & Build Configuration
- [`README.md`](file:///c:/Users/betel/Music/S/FinTrack/README.md): Primary project documentation containing technical overview, video demo link, comprehensive file descriptions, and architectural design decision rationale.
- [`supabase_schema.sql`](file:///c:/Users/betel/Music/S/FinTrack/supabase_schema.sql): Complete PostgreSQL database schema containing table definitions (`profiles`, `transactions`, `budgets`, `savings_goals`, `savings_transfers`, `notification_preferences`), Row-Level Security (RLS) policies, indexes for query acceleration, automated timestamp triggers, and Supabase Storage bucket security policies.
- [`Fin/package.json`](file:///c:/Users/betel/Music/S/FinTrack/Fin/package.json): Project dependencies and build scripts, including React 19, Vite, TypeScript, TanStack Query v5, Supabase JS client, Recharts, Lucide Icons, Date-fns, Canvas Confetti, and Tailwind CSS v4.
- [`Fin/vite.config.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/vite.config.ts): Vite build and development configuration loading the React compiler plugin and Tailwind CSS v4 Vite integration.
- [`Fin/tsconfig.json`](file:///c:/Users/betel/Music/S/FinTrack/Fin/tsconfig.json) & [`Fin/tsconfig.app.json`](file:///c:/Users/betel/Music/S/FinTrack/Fin/tsconfig.app.json): Strict TypeScript compiler options ensuring end-to-end type safety throughout the codebase.

#### Core Application Entry & Routing
- [`Fin/src/main.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/main.tsx): Entry point of the React application that attaches the virtual DOM tree to the `root` container in `index.html`.
- [`Fin/src/App.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/App.tsx): Root application orchestrator setting up the global provider hierarchy (`ErrorBoundary`, `QueryClientProvider`, `AuthProvider`, `UIProvider`) and configuring React Router routes (`/auth`, `/dashboard`, `/dashboard/transactions`, `/dashboard/budgets`, `/dashboard/savings`, `/dashboard/settings`).
- [`Fin/src/index.css`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/index.css): Global design system styling containing Tailwind CSS v4 directives, custom font configurations, dark glassmorphic utility classes, custom scrollbars, and keyframe animations.

#### Domain Types & Shared Utilities
- [`Fin/src/types/index.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/types/index.ts): Central TypeScript definitions declaring the core models of the application: `Transaction`, `TransactionType`, `PaymentMethod`, `Budget`, `SavingsGoal`, `SavingsTransfer`, `UserProfile`, `NotificationPreferences`, and `ToastMessage`.
- [`Fin/src/lib/supabase.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/lib/supabase.ts): Supabase client initialization, configuration validation, environment variable extraction, and receipt image upload handling via Supabase Storage.
- [`Fin/src/lib/queryClient.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/lib/queryClient.ts): Preconfigured TanStack QueryClient instance setting optimal default caching (`staleTime: 5 min`, `gcTime: 10 min`, `refetchOnWindowFocus: false`).
- [`Fin/src/lib/queryKeys.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/lib/queryKeys.ts): Centralized query key factory standardizing cache keys for transactions, budgets, savings goals, transfers, profiles, and user preferences.
- [`Fin/src/lib/utils.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/lib/utils.ts): Helper functions for Tailwind class merging (`cn`), Ethiopian Birr currency formatting (`formatETB`), human-readable relative dates (`formatTransactionDate`), Ethiopian payment method definitions, and predefined expense/income category metadata.

#### State Management Contexts
- [`Fin/src/context/AuthContext.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/context/AuthContext.tsx): Manages Supabase user authentication state, active sessions, real-time auth state listener subscriptions, sign-in, sign-up, sign-out, and password reset flows. Automatically purges TanStack Query cache upon user logout to prevent data leakage between sessions.
- [`Fin/src/context/UIContext.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/context/UIContext.tsx): Pure client UI state manager powered by `useReducer`. Manages transient interface state such as Quick-Add modal visibility, global search queries, multi-criteria filter selections (category, type, payment method), and toast notification queues with auto-dismiss timeouts.

#### API & Persistence Service Layer
- [`Fin/src/services/financeService.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/services/financeService.ts): Asynchronous service module encapsulating all communication with Supabase PostgreSQL tables and storage. Provides typed methods for fetching, adding, updating, and deleting transactions; importing CSV records; handling receipt binary uploads; managing budget CRUD; executing savings transfers; and updating user profiles and notification settings.

#### Custom React Query Hooks & Analytics
- [`Fin/src/hooks/useTransactions.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/hooks/useTransactions.ts): Encapsulates transaction queries and mutations (`useQuery`, `useMutation`), managing loading states, error handling, toast triggers, and automatic query cache invalidation.
- [`Fin/src/hooks/useBudgets.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/hooks/useBudgets.ts): Manages budget queries, upserts, deletions, and active limit calculations with automated cache invalidation.
- [`Fin/src/hooks/useSavings.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/hooks/useSavings.ts): Handles savings goals, transfer history logging, deposit executions, and triggers celebration confetti upon goal completion.
- [`Fin/src/hooks/useFinancialAnalytics.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/hooks/useFinancialAnalytics.ts): Pure memoized calculation hook computing net balance, current month income, current month expenses, category spending distribution maps, and identifying overspent budgets.
- [`Fin/src/hooks/useUserProfile.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/hooks/useUserProfile.ts): Queries and updates user profile data, avatars, display names, and target monthly incomes.
- [`Fin/src/hooks/useNotificationPreferences.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/hooks/useNotificationPreferences.ts): Manages user preference toggles for alerts, daily reminders, and weekly summaries.

#### Page Views
- [`Fin/src/pages/AuthPage.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/pages/AuthPage.tsx): Authentication page supporting seamless switching between Sign In, Sign Up, and Password Reset with demo-mode credentials and responsive feedback.
- [`Fin/src/pages/DashboardPage.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/pages/DashboardPage.tsx): Primary executive summary dashboard integrating total balance cards, active budget alert banners, category donut charts, cash flow charts, and recent transaction feeds.
- [`Fin/src/pages/TransactionsPage.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/pages/TransactionsPage.tsx): Ledger view featuring real-time search, multi-faceted filtering, summary stat cards, chronological feeds, CSV import/export, receipt viewer modal, and edit/delete modal triggers.
- [`Fin/src/pages/BudgetsPage.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/pages/BudgetsPage.tsx): Budget tracking center displaying aggregate spending statistics, category budget cards with dynamic progress meters, overspent warnings, and budget creation controls.
- [`Fin/src/pages/SavingsPage.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/pages/SavingsPage.tsx): Dedicated savings dashboard tracking total accumulated capital, active goal cards, progress percentages, deposit modals, and savings transfer audit logs.
- [`Fin/src/pages/SettingsPage.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/pages/SettingsPage.tsx): Application settings hub for profile management, monthly income targets, currency settings, notification preferences, and session logout.

#### Layout Components
- [`Fin/src/components/layout/layout.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/layout.tsx): Top-level responsive layout shell assembling the Sidebar, Header, nested `<Outlet />`, Quick-Add floating trigger, modal mount points, and the global ToastContainer.
- [`Fin/src/components/layout/Sidebar.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/Sidebar.tsx): Glassmorphic desktop sidebar with brand emblem, navigation links, active route highlights, and quick sign-out button.
- [`Fin/src/components/layout/Header.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/Header.tsx): Top navigation header displaying dynamic page titles, global quick-add button, notification indicator, user avatar, and user profile drawer.
- [`Fin/src/components/layout/ProtectedRoute.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/ProtectedRoute.tsx): Route guard verifying authentication status before rendering child views, redirecting unauthenticated users to `/auth`.
- [`Fin/src/components/layout/ErrorBoundary.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/ErrorBoundary.tsx): Class-based error boundary catching uncaught runtime exceptions and rendering a fallback recovery screen.
- [`Fin/src/components/layout/QuickAddModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/QuickAddModal.tsx): Floating action button providing single-click transaction creation from any view.
- [`Fin/src/components/layout/navItems.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/navItems.tsx): Centralized navigation configuration defining route paths, titles, and Lucide icons.

#### Feature Components (Dashboard, Transactions, Budgets, Savings, Settings, UI)
- [`Fin/src/components/dashboard/TotalBalanceCard.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/dashboard/TotalBalanceCard.tsx): Hero card displaying net balance, monthly income, monthly expenses, and quick action buttons.
- [`Fin/src/components/dashboard/BudgetAlertBanner.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/dashboard/BudgetAlertBanner.tsx): Warning banner alerting users when categories approach or exceed their budget caps.
- [`Fin/src/components/dashboard/CategoryDonutChart.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/dashboard/CategoryDonutChart.tsx): Interactive Recharts donut chart detailing monthly expense distribution with custom tooltips and legends.
- [`Fin/src/components/dashboard/MiniCashFlow.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/dashboard/MiniCashFlow.tsx): Visual bar comparison showing total income versus total expenses.
- [`Fin/src/components/dashboard/RecentTransactions.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/dashboard/RecentTransactions.tsx): Compact transaction feed displaying the latest financial entries with category icons and payment badges.
- [`Fin/src/components/transactions/TransactionRow.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/TransactionRow.tsx): Individual transaction item showing category icon, description, payment badge, date, amount with color coding, receipt thumbnail, and action menu.
- [`Fin/src/components/transactions/TransactionFilters.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/TransactionFilters.tsx): Search input and dropdown filters for category, type, and payment methods.
- [`Fin/src/components/transactions/TransactionStats.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/TransactionStats.tsx): Ledger statistics bar summarizing total transaction counts, income, expenses, and net sum.
- [`Fin/src/components/transactions/AddModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/AddModal.tsx): Full-featured transaction creation dialog with amount, type, category, payment method, date picker, receipt uploader, and notes.
- [`Fin/src/components/transactions/EditTransactionModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/EditTransactionModal.tsx): Modal dialog for editing existing transaction records and replacing receipt attachments.
- [`Fin/src/components/transactions/CsvImportModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/CsvImportModal.tsx): Modal handling client-side CSV parsing, data preview, validation, and batch database ingestion.
- [`Fin/src/components/transactions/ReceiptViewerModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/ReceiptViewerModal.tsx): Fullscreen modal for viewing uploaded receipts and payment verification slips.
- [`Fin/src/components/transactions/ChronologicalFeed.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/transactions/ChronologicalFeed.tsx): Date-grouped feed rendering transactions under "Today", "Yesterday", and formatted date headers.
- [`Fin/src/components/budgets/BudgetCard.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/budgets/BudgetCard.tsx): Budget card with dynamic progress bar, remaining allowance indicator, overspend warnings, and edit/delete actions.
- [`Fin/src/components/budgets/BudgetSummaryStats.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/budgets/BudgetSummaryStats.tsx): Metric cards displaying total budget pool, total spent, remaining funds, and overspent categories count.
- [`Fin/src/components/budgets/CreateBudgetModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/budgets/CreateBudgetModal.tsx): Dialog for creating or modifying category budget limits, periods, and alert thresholds.
- [`Fin/src/components/budgets/OverspentAlertsSection.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/budgets/OverspentAlertsSection.tsx): Dedicated alerts section highlighting all categories currently exceeding their budget threshold.
- [`Fin/src/components/savings/SavingsGoalCard.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/savings/SavingsGoalCard.tsx): Goal card displaying current savings, target amount, progress bar, target date, and deposit button.
- [`Fin/src/components/savings/SavingsSummaryStats.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/savings/SavingsSummaryStats.tsx): Header stats summarizing total saved, total target, average progress, and completed goals.
- [`Fin/src/components/savings/CreateSavingsGoalModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/savings/CreateSavingsGoalModal.tsx): Dialog for creating savings targets with custom names, amounts, categories, icons, and deadlines.
- [`Fin/src/components/savings/TransferToSavingModal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/savings/TransferToSavingModal.tsx): Deposit modal enabling fund transfers into savings goals with source payment method selection and celebration triggers.
- [`Fin/src/components/savings/SavingsTransfersList.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/savings/SavingsTransfersList.tsx): Audit log listing past savings deposits with dates and payment sources.
- [`Fin/src/components/settings/ProfileManagement.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/settings/ProfileManagement.tsx): Form for updating user profile details, avatars, and target monthly incomes.
- [`Fin/src/components/settings/NotificationPreferencesView.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/settings/NotificationPreferencesView.tsx): Switch controls for configuring app alert preferences.
- [`Fin/src/components/ui/Button.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/ui/Button.tsx), [`Input.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/ui/Input.tsx), [`Select.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/ui/Select.tsx), [`Modal.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/ui/Modal.tsx), [`ProgressBar.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/ui/ProgressBar.tsx), [`ToastContainer.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/ui/ToastContainer.tsx): Reusable headless UI components crafted with Tailwind CSS v4, smooth animations, and accessibility in mind.

---

### Architectural Debates & Technical Design Choices

During the development of FinTrack, several core architectural tradeoffs were evaluated to balance performance, scalability, developer ergonomics, and user experience.

#### 1. State Management: The Shift from Pure Context/Reducer to a Dual-Tier Architecture
In the initial prototype, the application attempted to manage all global state—both remote database records (transactions, budgets, savings goals) and client UI states (modal open states, search query strings, active filter selections)—using React's built-in `useContext` and `useReducer`.

However, as the feature set expanded, this monolithic Context approach revealed significant shortcomings:
- **Frequent Unnecessary Re-renders**: Any time a single transaction was updated or a filter changed, every component consuming the broad context re-rendered, degrading dashboard and chart performance.
- **Complex Async Reducer Boilerplate**: Handling loading spinners, network errors, retries, and optimistic updates inside a reducer required verbose custom action types (`FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`, `OPTIMISTIC_UPDATE`).
- **Cache Synchronization & Stale Data Issues**: When a user modified a transaction on the ledger, other views (such as the Dashboard and Budget calculations) had to manually coordinate state updates or re-fetch everything from scratch.

**The Chosen Solution**: A clear separation between **Server State** and **Client UI State**:
- **TanStack Query (`@tanstack/react-query`)** was introduced for all server-originating asynchronous data. TanStack Query automatically provides intelligent caching, request deduplication, background re-fetching, optimistic updates, and declarative cache invalidation (e.g., `queryClient.invalidateQueries({ queryKey: queryKeys.transactions(userId) })`).
- **React `useContext` + `useReducer` (`UIContext.tsx`)** was retained exclusively for purely local, synchronous interface state: toggling the Quick-Add modal, storing the search filter string, tracking active category/type filter dropdowns, and managing the active toast notification queue.

This dual-tier separation dramatically simplified component logic, eliminated boilerplate, and delivered instantaneous UI reactivity.

#### 2. Layout Hierarchy: Dedicated Layout Page vs. Monolithic App.tsx Routing
Another critical design debate centered on how to structure routing and top-level layout wrappers. An early idea was to embed the Sidebar, Header, Quick-Add FAB, and ToastContainer directly into `App.tsx` around `<Routes>`.

**Why this was rejected**:
- Placing layout chrome directly in `App.tsx` forced authentication pages (`/auth`, `/login`) to either awkwardly hide the sidebar using conditional CSS or duplicate route wrapping logic.
- It created tight coupling between route declarations, global providers, and UI presentation.

**The Chosen Solution**:
- `App.tsx` serves as a clean, declarative routing manifest containing only provider initialization and route definitions.
- Public routes (`/auth`) render their standalone auth view without layout chrome.
- Protected application routes (`/dashboard/*`) are nested under a dedicated [`Layout.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/layout.tsx) wrapper that uses React Router's `<Outlet />` pattern.
- [`Layout.tsx`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/layout.tsx) cleanly encapsulates the desktop Sidebar, mobile responsive Header, scrollable content area, floating action triggers, and global toast viewport inside a [`ProtectedRoute`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/components/layout/ProtectedRoute.tsx) boundary.

#### 3. Data Layer: Dedicated Service Layer (`financeService.ts`) vs. Direct Component Queries
Rather than allowing UI components or custom hooks to invoke `supabase.from('transactions').select(...)` directly, all database queries, mutations, data parsing, and file storage uploads were isolated inside a dedicated [`financeService.ts`](file:///c:/Users/betel/Music/S/FinTrack/Fin/src/services/financeService.ts) module.

**Advantages**:
- **Decoupled Business Logic**: If the backend database schema or API endpoints change, only `financeService.ts` needs modification, leaving React components untouched.
- **Robust Error Handling**: Network failures and edge cases are caught and sanitized before reaching UI hooks.
- **Type Safety**: Raw database rows are transformed and validated into strongly typed TypeScript models with numeric conversions (e.g., converting Postgres `NUMERIC` strings to JavaScript numbers).

#### 4. Dual-Action Savings Transfer System
When a user deposits money into a savings goal, the system does not simply increment a goal counter. In financial accounting, moving money into savings represents a liquidity shift. Therefore, `transferToSavingsGoal` in `financeService.ts` executes a two-step operation:
1. Records a dedicated `savings_transfers` log entry and updates `savings_goals.current_amount`.
2. Automatically generates a matching `transfer` record in the `transactions` ledger tagged with the user's selected source payment method (*telebirr*, *CBE*, *Cash*, etc.).

This ensures that the user's Total Balance card and cash-flow analytics accurately reflect the money moved into savings without requiring double manual entry.

---

### Getting Started Locally

#### Prerequisites
- Node.js (v18.0.0 or higher)
- npm or pnpm
- A free [Supabase](https://supabase.com) project for cloud database and authentication (or run with local mock fallback).

#### Installation & Setup
1. Clone the repository and navigate to the application folder:
   ```bash
   cd Fin
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables by creating a `.env` file in the `Fin` directory:
   ```env
   VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Initialize the database schema:
   - Open your Supabase Project Dashboard -> **SQL Editor**.
   - Copy the entire contents of [`supabase_schema.sql`](file:///c:/Users/betel/Music/S/FinTrack/supabase_schema.sql) and execute the query.

5. Start the local Vite development server:
   ```bash
   npm run dev
   ```

6. Open your browser and navigate to `http://localhost:5173` to explore FinTrack.
