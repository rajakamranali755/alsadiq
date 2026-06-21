# Al Sadiq Donor Management & Accounts Handling System

Frontend-only build, all 13 modules, dummy JSON, ready for ASP.NET Core API integration via an Axios service layer.

## Stack note (important)

This Lovable project runs on TanStack Start (not plain CRA). I'll honor your "plain React JS" preference as much as the platform allows:

- Components written in plain JavaScript (`.jsx`), no TypeScript types in app code.
- Routing uses TanStack Router's file-based routes (required by the platform) instead of `react-router-dom`. Same mental model: one file per route, `<Link>` for navigation, protected layout via an `_authenticated` route. If you later port to a CRA/Vite plain-JS shell with `react-router-dom`, the page components move over 1:1.
- Styling: Tailwind CSS v4 (already configured) with a dark-green / gold theme via design tokens. No Material UI.
- HTTP: Axios service layer with a configurable `baseURL` (env var) so swapping to your ASP.NET Core API is a one-line change.
- Auth/data: dummy JSON in `src/mock/`, served through the Axios layer with a mock adapter so screens look and behave like real API calls.

## Theme & UI

- Primary `#0B5D3B` (dark green), Secondary `#D4AF37` (gold), white background, subtle Islamic-trust feel (geometric accents, refined typography, generous spacing).
- Fonts: Outfit (headings) + Inter (body) via `@fontsource`.
- Light + Dark mode (class-based), responsive (mobile sidebar drawer, desktop fixed sidebar).
- Reusable shadcn/ui primitives (Button, Card, Table, Dialog, Input, Select, Tabs, Toast, etc.) restyled to the brand.

## Folder structure

```text
src/
  routes/                      # TanStack file-based routes
    __root.jsx
    index.jsx                  # redirects to /dashboard or /login
    login.jsx
    forgot-password.jsx
    _authenticated.jsx         # layout: Sidebar + Header + Outlet (guard)
    _authenticated.dashboard.jsx
    _authenticated.donors.index.jsx
    _authenticated.donors.new.jsx
    _authenticated.donors.$id.jsx           # profile w/ tabs
    _authenticated.donors.$id.edit.jsx
    _authenticated.donations.index.jsx
    _authenticated.donations.new.jsx
    _authenticated.receipts.index.jsx
    _authenticated.receipts.$id.jsx         # printable receipt
    _authenticated.income.index.jsx
    _authenticated.income.new.jsx
    _authenticated.expenses.index.jsx
    _authenticated.expenses.new.jsx
    _authenticated.accounts.index.jsx       # cash + bank summary
    _authenticated.accounts.transactions.jsx
    _authenticated.reports.index.jsx        # tabs: donor/financial/date/project
    _authenticated.users.jsx
    _authenticated.settings.jsx
    _authenticated.backup.jsx
    not-found.jsx / error boundaries
  components/
    layout/        Sidebar, Header, Footer, MobileNav, ThemeToggle
    ui/            shadcn primitives (existing)
    common/        DataTable, StatCard, PageHeader, EmptyState, ConfirmDialog,
                   Loader, ExportMenu (Excel/PDF/Print), FileUpload
    charts/        MonthlyDonationsChart, IncomeVsExpenseChart, DonorDistributionChart (recharts)
    forms/         DonorForm, DonationForm, IncomeForm, ExpenseForm, UserForm, OrgSettingsForm
    receipt/       ReceiptTemplate (printable)
  context/
    AuthContext.jsx            user + role + login/logout, persisted to localStorage
    ThemeContext.jsx           light/dark
    NotificationContext.jsx    toast + bell dropdown feed
  services/                    Axios layer
    api.js                     axios instance, interceptors, baseURL from VITE_API_URL
    mockAdapter.js             swaps to dummy data when no baseURL
    authService.js
    donorService.js
    donationService.js
    receiptService.js
    incomeService.js
    expenseService.js
    accountService.js
    reportService.js
    userService.js
    settingsService.js
    backupService.js
  mock/                        dummy JSON: donors, donations, receipts, income,
                               expenses, accounts, transactions, users, org, notifications
  hooks/                       useAuth, useRole, usePagination, useDebounce, useExport
  utils/                       formatCurrency (PKR), formatDate, exportExcel (xlsx),
                               exportPdf (jspdf + autotable), printReceipt, rbac
  constants/                   donationTypes, paymentMethods, expenseCategories, roles
```

## Modules — what ships

1. **Auth**: Login (email/password/remember/forgot link), Forgot Password (mock email), role-based guard (`Super Admin / Admin / Accountant / Data Entry`). RBAC helper hides menu items + blocks routes.
2. **Dashboard**: 6 stat cards (Donors, Donations, Income, Expenses, Cash, Bank), 3 charts (monthly donations bar, income-vs-expense line, donor distribution donut), Recent Activities + Latest Donations lists.
3. **Donor Management**: searchable/filterable/paginated DataTable, Add/Edit/Delete with confirm dialog, Export (Excel/PDF/Print), full profile page with tabs (Profile, Donations, Receipts, Reports), totals + last donation.
4. **Donation Management**: list + filters (type, project, method, date range), Add Donation modal/page, status badges, auto-link to donor profile.
5. **Receipts**: auto receipt #, printable A4/thermal template, PDF download (jspdf), "email receipt" stub, history list.
6. **Income**: list, add, categories.
7. **Expenses**: list, add (with attachment upload UI — stored as object URL in mock), category dropdown, receipt thumbnail.
8. **Cash & Bank Accounts**: summary cards, bank accounts CRUD, transactions page (deposit/withdrawal/transfer form).
9. **Reports**: tabbed (Donor / Financial / Date / Project), date-range picker, charts + table, export Excel/PDF/Print.
10. **Settings**: org info form (logo upload preview), user management table with roles.
11. **Notifications**: bell dropdown in header (new donation, receipt generated, expense added) + toast on actions.
12. **Backup**: "Backup Now" downloads a JSON of all mock data; backup history list; restore from JSON file.
13. **System**: 404 page, error boundary, loading skeletons, mobile responsive, dark mode toggle.

## Dummy data

Seeded with ~30 donors, ~120 donations, matching receipts, ~40 income/expense rows, 3 bank accounts, 5 users covering all roles. Login accepts any seeded user email with password `password` (clearly noted on the login screen).

## Axios layer for ASP.NET Core handoff

```js
// src/services/api.js
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '' });
api.interceptors.request.use(attachToken);
api.interceptors.response.use(ok, handle401);
```

Each service exports `list/get/create/update/remove` calling REST paths (`/api/donors`, `/api/donations`, ...). When `VITE_API_URL` is unset, the mock adapter intercepts and returns dummy data — so flipping to your real API is just setting the env var.

## Out of scope (frontend-only build)

- Real authentication, real email sending, real PDF email delivery, real file storage, real DB persistence across sessions (mock state resets on reload except for a localStorage cache of the logged-in user and theme).

## Build order (single pass)

1. Theme tokens, fonts, layout shell (Sidebar/Header/Footer), routing skeleton, Auth context + Login/guard.
2. Dashboard + charts.
3. Donors (list, form, profile tabs).
4. Donations + Receipts (with print/PDF).
5. Income, Expenses, Accounts.
6. Reports (with exports).
7. Users, Settings, Notifications, Backup, 404/error.
8. Polish pass: responsive, dark mode, empty/loading states.